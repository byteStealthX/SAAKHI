import { NextRequest, NextResponse } from 'next/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { apiError } from '@/lib/api-response';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { profileUpdateSchema } from '@/lib/validators';

export async function GET() {
  if (!isSupabaseConfigured()) {
    return apiError('SUPABASE_NOT_CONFIGURED', 'Authentication requires Supabase configuration.', 503);
  }

  const supabase = await createClient();
  if (!supabase) return apiError('INTERNAL_ERROR', 'Database unavailable', 500);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return apiError('UNAUTHORIZED', 'Sign in required.', 401);

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) return apiError('DB_ERROR', error.message, 404);
  return NextResponse.json({ profile });
}

export async function PATCH(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return apiError('SUPABASE_NOT_CONFIGURED', 'Authentication requires Supabase configuration.', 503);
  }

  const supabase = await createClient();
  if (!supabase) return apiError('INTERNAL_ERROR', 'Database unavailable', 500);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return apiError('UNAUTHORIZED', 'Sign in required.', 401);

  const body = await request.json().catch(() => null);
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message || 'Invalid profile update',
      400
    );
  }

  const { data, error } = await supabase
    .from('profiles')
    .upsert({ id: user.id, ...parsed.data }, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) return apiError('DB_ERROR', error.message, 500);
  return NextResponse.json({ profile: data });
}

export async function DELETE() {
  if (!isSupabaseConfigured()) {
    return apiError('SUPABASE_NOT_CONFIGURED', 'Authentication requires Supabase configuration.', 503);
  }

  const supabase = await createClient();
  if (!supabase) return apiError('INTERNAL_ERROR', 'Database unavailable', 500);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return apiError('UNAUTHORIZED', 'Sign in required.', 401);

  // Delete profile (cascades to user_reminders, saved_items, assistant_messages)
  const { error: deleteProfileError } = await supabase
    .from('profiles')
    .delete()
    .eq('id', user.id);

  if (deleteProfileError) {
    return apiError('DB_ERROR', deleteProfileError.message, 500);
  }

  // If service role key is present, also remove auth.users record
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (
    serviceRoleKey &&
    supabaseUrl &&
    !serviceRoleKey.includes('your-supabase-service-role-key')
  ) {
    try {
      const admin = createAdminClient(supabaseUrl, serviceRoleKey);
      await admin.auth.admin.deleteUser(user.id);
    } catch {
      // Non-blocking fallback: profile & user data already purged
    }
  }

  await supabase.auth.signOut();
  return NextResponse.json({ deleted: true });
}
