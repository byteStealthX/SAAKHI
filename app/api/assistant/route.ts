import { NextRequest, NextResponse } from 'next/server';
import { apiError } from '@/lib/api-response';
import { assistantRequestSchema } from '@/lib/validators';
import {
  checkEmergency,
  checkRateLimit,
  getStaticEmergencyResponse,
} from '@/lib/ai/safety';
import { generateSafeAssistantReply } from '@/lib/ai/gemini';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'local-client';

    if (!checkRateLimit(`assistant:${ip}`)) {
      return apiError(
        'RATE_LIMITED',
        'Too many requests. Please wait a minute and try again.',
        429
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = assistantRequestSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        'VALIDATION_ERROR',
        parsed.error.issues[0]?.message || 'Invalid request',
        400
      );
    }

    const { message, locale, district } = parsed.data;

    // Step 3: Deterministic emergency pre-check BEFORE LLM
    const emergency = checkEmergency(message);
    if (emergency.isEmergency && emergency.type) {
      const staticReply = getStaticEmergencyResponse(locale, emergency.type);

      // Log anonymous emergency flag if Supabase is configured & user opted in
      await maybeStoreChat(message, staticReply.answer, true);

      return NextResponse.json(staticReply);
    }

    // Steps 4-7: Context retrieval, Gemini call, output safety scan, disclaimer
    const reply = await generateSafeAssistantReply(message, locale, district);

    await maybeStoreChat(message, reply.answer, false);

    return NextResponse.json(reply);
  } catch (err) {
    console.error('Assistant route error:', err);
    return apiError(
      'INTERNAL_ERROR',
      'Unable to process your question right now.',
      500
    );
  }
}

async function maybeStoreChat(
  userMessage: string,
  assistantAnswer: string,
  flaggedEmergency: boolean
) {
  if (!isSupabaseConfigured()) return;
  try {
    const supabase = await createClient();
    if (!supabase) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('consent_ai')
      .eq('id', user.id)
      .single();

    if (!profile?.consent_ai) return;

    await supabase.from('assistant_messages').insert([
      {
        user_id: user.id,
        role: 'user',
        content: userMessage,
        flagged_emergency: flaggedEmergency,
      },
      {
        user_id: user.id,
        role: 'assistant',
        content: assistantAnswer,
        flagged_emergency: flaggedEmergency,
      },
    ]);
  } catch {
    // Non-blocking: never fail assistant response if logging fails
  }
}
