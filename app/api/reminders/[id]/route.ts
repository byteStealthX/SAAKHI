import { NextRequest, NextResponse } from 'next/server';
import { apiError } from '@/lib/api-response';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { updateReminderSchema } from '@/lib/validators';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return apiError('SUPABASE_NOT_CONFIGURED', 'Authentication requires Supabase configuration.', 503);
  }

  const { id } = await context.params;
  const supabase = await createClient();
  if (!supabase) return apiError('INTERNAL_ERROR', 'Database unavailable', 500);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return apiError('UNAUTHORIZED', 'Sign in required.', 401);

  const body = await request.json().catch(() => null);
  const parsed = updateReminderSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message || 'Invalid update payload',
      400
    );
  }

  const { data, error } = await supabase
    .from('user_reminders')
    .update(parsed.data)
    .eq('id', id)
    .eq('user_id', user.id)
    .select('*, template:reminder_templates(*)')
    .single();

  if (error) {
    return apiError('DB_ERROR', error.message, 404);
  }

  return NextResponse.json({ reminder: data });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return apiError('SUPABASE_NOT_CONFIGURED', 'Authentication requires Supabase configuration.', 503);
  }

  const { id } = await context.params;
  const supabase = await createClient();
  if (!supabase) return apiError('INTERNAL_ERROR', 'Database unavailable', 500);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return apiError('UNAUTHORIZED', 'Sign in required.', 401);

  const { error } = await supabase
    .from('user_reminders')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    return apiError('DB_ERROR', error.message, 500);
  }

  return NextResponse.json({ deleted: true });
}
