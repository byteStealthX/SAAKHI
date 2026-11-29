import { NextRequest, NextResponse } from 'next/server';
import { apiError } from '@/lib/api-response';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { createReminderSchema } from '@/lib/validators';

export async function GET() {
  if (!isSupabaseConfigured()) {
    return apiError('SUPABASE_NOT_CONFIGURED', 'Authentication requires Supabase configuration.', 503);
  }

  const supabase = await createClient();
  if (!supabase) return apiError('INTERNAL_ERROR', 'Database unavailable', 500);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return apiError('UNAUTHORIZED', 'Please sign in to view reminders.', 401);
  }

  const { data, error } = await supabase
    .from('user_reminders')
    .select('*, template:reminder_templates(*)')
    .eq('user_id', user.id)
    .order('due_date', { ascending: true });

  if (error) {
    return apiError('DB_ERROR', error.message, 500);
  }

  return NextResponse.json({ reminders: data || [] });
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

  if (!user) {
    return apiError('UNAUTHORIZED', 'Please sign in to create reminders.', 401);
  }

  const body = await request.json().catch(() => null);
  const parsed = createReminderSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message || 'Invalid reminder payload',
      400
    );
  }

  const { template_id, custom_title, due_date, repeat_days } = parsed.data;

  const { data, error } = await supabase
    .from('user_reminders')
    .insert({
      user_id: user.id,
      template_id: template_id || null,
      custom_title: custom_title || null,
      due_date,
      repeat_days: repeat_days ?? null,
      status: 'pending',
    })
    .select('*, template:reminder_templates(*)')
    .single();

  if (error) {
    return apiError('DB_ERROR', error.message, 500);
  }

  return NextResponse.json({ reminder: data }, { status: 201 });
}
