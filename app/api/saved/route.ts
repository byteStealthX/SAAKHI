import { NextRequest, NextResponse } from 'next/server';
import { apiError } from '@/lib/api-response';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { savedItemSchema } from '@/lib/validators';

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

  const { data, error } = await supabase
    .from('saved_items')
    .select('*')
    .eq('user_id', user.id);

  if (error) return apiError('DB_ERROR', error.message, 500);
  return NextResponse.json({ items: data || [] });
}

export async function POST(request: NextRequest) {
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
  const parsed = savedItemSchema.safeParse(body);
  if (!parsed.success) {
    return apiError('VALIDATION_ERROR', 'Invalid saved item payload', 400);
  }

  const { item_type, item_id } = parsed.data;
  const { data, error } = await supabase
    .from('saved_items')
    .upsert(
      { user_id: user.id, item_type, item_id },
      { onConflict: 'user_id,item_type,item_id' }
    )
    .select('*')
    .single();

  if (error) return apiError('DB_ERROR', error.message, 500);
  return NextResponse.json({ item: data }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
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
  const parsed = savedItemSchema.safeParse(body);
  if (!parsed.success) {
    return apiError('VALIDATION_ERROR', 'Invalid saved item payload', 400);
  }

  const { item_type, item_id } = parsed.data;
  const { error } = await supabase
    .from('saved_items')
    .delete()
    .eq('user_id', user.id)
    .eq('item_type', item_type)
    .eq('item_id', item_id);

  if (error) return apiError('DB_ERROR', error.message, 500);
  return NextResponse.json({ deleted: true });
}
