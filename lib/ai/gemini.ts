import { GoogleGenAI, HarmBlockThreshold, HarmCategory } from '@google/genai';
import { getArticles, getProviders } from '@/lib/data';
import { getLocalizedText } from '@/lib/utils';
import type {
  Article,
  AssistantResponsePayload,
  AssistantSuggestedAction,
  Locale,
  Provider,
} from '@/lib/types';
import { buildSystemPrompt } from './prompt';
import {
  getDisclaimer,
  getSafeRefusalFallback,
  scanUnsafeOutput,
  stripPii,
} from './safety';

interface RetrievedContext {
  articles: Article[];
  providers: Provider[];
  contextText: string;
}

export async function retrieveContext(
  query: string,
  locale: Locale,
  district?: string | null
): Promise<RetrievedContext> {
  const [allArticles, allProviders] = await Promise.all([
    getArticles(),
    getProviders(district ? { district } : {}),
  ]);

  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const scoreText = (haystack: string) => {
    const lower = haystack.toLowerCase();
    return tokens.reduce((acc, tok) => acc + (lower.includes(tok) ? 1 : 0), 0);
  };

  const matchedArticles = [...allArticles]
    .sort((a, b) => {
      const sa = scoreText(
        `${a.category} ${a.title.en} ${a.title.hi} ${a.title.mr} ${a.body.en}`
      );
      const sb = scoreText(
        `${b.category} ${b.title.en} ${b.title.hi} ${b.title.mr} ${b.body.en}`
      );
      return sb - sa;
    })
    .slice(0, 3);

  const matchedProviders = [...allProviders]
    .sort((a, b) => {
      const sa = scoreText(
        `${a.name} ${a.district} ${a.type} ${a.services.join(' ')}`
      );
      const sb = scoreText(
        `${b.name} ${b.district} ${b.type} ${b.services.join(' ')}`
      );
      return sb - sa;
    })
    .slice(0, 3);

  const articleLines = matchedArticles.map(
    (a) =>
      `[ARTICLE id="${a.id}" slug="${a.slug}" title="${getLocalizedText(a.title, locale)}"]\n${getLocalizedText(a.body, locale).slice(0, 450)}`
  );

  const providerLines = matchedProviders.map(
    (p) =>
      `[PROVIDER id="${p.id}" name="${p.name}" district="${p.district}" free="${p.is_free}" phone="${p.phone}" services="${p.services.join(',')}"]`
  );

  return {
    articles: matchedArticles,
    providers: matchedProviders,
    contextText: [...articleLines, ...providerLines].join('\n\n'),
  };
}

function buildFallbackResponse(
  message: string,
  locale: Locale,
  ctx: RetrievedContext
): AssistantResponsePayload {
  const disclaimer = getDisclaimer(locale);

  // If the user is asking for medication/diagnosis, explicitly refuse safely
  if (
    /\b(tablet|medicine|pill|dose|dosage|diagnos|do i have|which drug|गोली|दवा|गोळी|औषध)\b/i.test(
      message
    )
  ) {
    return {
      answer: getSafeRefusalFallback(locale),
      suggested_actions: ctx.providers.slice(0, 2).map((p) => ({
        type: 'provider',
        id: p.id,
        label: p.name,
      })),
      see_doctor: true,
      fallback_used: true,
      disclaimer,
    };
  }

  const topArticle = ctx.articles[0];
  const topProvider = ctx.providers[0];

  const introMap: Record<Locale, string> = {
    en: topArticle
      ? `Here is general information from our verified guide "${getLocalizedText(topArticle.title, 'en')}": ${getLocalizedText(topArticle.body, 'en').slice(0, 240)}...`
      : 'I can help you explore verified health guides, free clinics, and preventive check-up reminders.',
    hi: topArticle
      ? `हमारी सत्यापित मार्गदर्शिका "${getLocalizedText(topArticle.title, 'hi')}" से सामान्य जानकारी: ${getLocalizedText(topArticle.body, 'hi').slice(0, 240)}...`
      : 'मैं आपको सत्यापित स्वास्थ्य लेख, मुफ्त क्लिनिक और नियमित जांच रिमाइंडर खोजने में मदद कर सकती हूँ।',
    mr: topArticle
      ? `आमच्या प्रमाणित मार्गदर्शिकेतील "${getLocalizedText(topArticle.title, 'mr')}" सामान्य माहिती: ${getLocalizedText(topArticle.body, 'mr').slice(0, 240)}...`
      : 'मी तुम्हाला प्रमाणित आरोग्य माहिती, मोफत दवाखाने आणि नियमित तपासणी स्मरणपत्रे शोधण्यात मदत करू शकते.',
  };

  const actions: AssistantSuggestedAction[] = [];
  if (topArticle) {
    actions.push({
      type: 'article',
      id: topArticle.slug,
      label: getLocalizedText(topArticle.title, locale),
    });
  }
  if (topProvider) {
    actions.push({
      type: 'provider',
      id: topProvider.id,
      label: topProvider.name,
    });
  }

  return {
    answer: introMap[locale],
    suggested_actions: actions,
    see_doctor: true,
    fallback_used: true,
    disclaimer,
  };
}

async function callGeminiWithTimeout(
  apiKey: string,
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userMessage,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.25,
        responseMimeType: 'application/json',
        abortSignal: controller.signal,
        safetySettings: [
          {
            category: HarmCategory.HARM_CATEGORY_HARASSMENT,
            threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
            threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
          },
        ],
      },
    });
    return response.text || '';
  } finally {
    clearTimeout(timer);
  }
}

export async function generateSafeAssistantReply(
  rawMessage: string,
  locale: Locale,
  district?: string | null
): Promise<AssistantResponsePayload> {
  const cleanMessage = stripPii(rawMessage);
  const ctx = await retrieveContext(cleanMessage, locale, district);
  const disclaimer = getDisclaimer(locale);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.includes('your-gemini-api-key')) {
    return buildFallbackResponse(cleanMessage, locale, ctx);
  }

  const systemPrompt = buildSystemPrompt(locale, ctx.contextText);

  // Try Gemini up to 2 times (initial + 1 retry)
  let rawJson = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      rawJson = await callGeminiWithTimeout(apiKey, systemPrompt, cleanMessage);
      if (rawJson) break;
    } catch {
      if (attempt === 1) {
        return buildFallbackResponse(cleanMessage, locale, ctx);
      }
    }
  }

  if (!rawJson) {
    return buildFallbackResponse(cleanMessage, locale, ctx);
  }

  try {
    const parsed = JSON.parse(rawJson) as {
      answer?: string;
      suggested_actions?: AssistantSuggestedAction[];
      see_doctor?: boolean;
    };

    let answer = typeof parsed.answer === 'string' ? parsed.answer.trim() : '';
    if (!answer || scanUnsafeOutput(answer)) {
      answer = getSafeRefusalFallback(locale);
    }

    const validActions: AssistantSuggestedAction[] = [];
    if (Array.isArray(parsed.suggested_actions)) {
      for (const act of parsed.suggested_actions.slice(0, 3)) {
        if (act.type === 'article') {
          const found = ctx.articles.find(
            (a) => a.id === act.id || a.slug === act.id
          );
          if (found) {
            validActions.push({
              type: 'article',
              id: found.slug,
              label: getLocalizedText(found.title, locale),
            });
          }
        } else if (act.type === 'provider') {
          const found = ctx.providers.find((p) => p.id === act.id);
          if (found) {
            validActions.push({
              type: 'provider',
              id: found.id,
              label: found.name,
            });
          }
        }
      }
    }

    return {
      answer,
      suggested_actions: validActions,
      see_doctor: Boolean(parsed.see_doctor),
      disclaimer,
    };
  } catch {
    return buildFallbackResponse(cleanMessage, locale, ctx);
  }
}
