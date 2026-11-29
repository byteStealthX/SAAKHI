import { NextResponse } from 'next/server';
import { apiError } from '@/lib/api-response';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';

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

  const [profileRes, remindersRes, savedRes, messagesRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('user_reminders').select('*').eq('user_id', user.id),
    supabase.from('saved_items').select('*').eq('user_id', user.id),
    supabase.from('assistant_messages').select('*').eq('user_id', user.id),
  ]);

  const exportPayload = {
    exported_at: new Date().toISOString(),
    app: 'SakhiCare+',
    profile: profileRes.data || null,
    reminders: remindersRes.data || [],
    saved_items: savedRes.data || [],
    assistant_messages: messagesRes.data || [],
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': 'attachment; filename="sakhicare-my-data.json"',
    },
  });
}
