import type { AssistantResponsePayload, Locale } from '@/lib/types';

export interface EmergencyCheckResult {
  isEmergency: boolean;
  type?: 'medical' | 'violence' | 'mental_health';
}

const MEDICAL_EMERGENCY_PATTERNS = [
  /heavy\s+bleeding/i,
  /bleeding\s+heavily/i,
  /bleeding\s+in\s+pregnancy/i,
  /severe\s+(abdominal|stomach|belly)\s+pain/i,
  /no\s+fetal\s+movement/i,
  /baby\s+(not|stopped)\s+moving/i,
  /chest\s+pain/i,
  /can'?t\s+breathe/i,
  /unconscious/i,
  // Hindi
  /तेज\s*रक्तस्राव/,
  /बहुत\s*खून\s*बह/,
  /पेट\s*में\s*तेज\s*दर्द/,
  /शिशु\s*की\s*हलचल\s*(नहीं|बंद)/,
  /सीने\s*में\s*दर्द/,
  // Marathi
  /अति\s*रक्तस्त्राव/,
  /खूप\s*रक्तस्त्राव/,
  /पोटात\s*तीव्र\s*वेदना/,
  /बाळाची\s*हालचाल\s*(नाही|बंद)/,
  /छातीत\s*दुख/,
];

const MENTAL_HEALTH_PATTERNS = [
  /suicid(e|al)/i,
  /kill\s+myself/i,
  /end\s+my\s+life/i,
  /self[-\s]?harm/i,
  /want\s+to\s+die/i,
  // Hindi
  /आत्महत्या/,
  /खुद\s*को\s*नुकसान/,
  /मरना\s*चाहती/,
  // Marathi
  /आत्महत्या/,
  /स्वतःला\s*इजा/,
  /जगायचे\s*नाही/,
];

const VIOLENCE_PATTERNS = [
  /domestic\s+violence/i,
  /husband\s+(hits|beats|beating|abuse)/i,
  /being\s+(abused|beaten|hit)/i,
  /unsafe\s+at\s+home/i,
  /dowry\s+harassment/i,
  // Hindi
  /घरेलू\s*हिंसा/,
  /मारपीट/,
  /घर\s*में\s*असुरक्षित/,
  // Marathi
  /कौटुंबिक\s*हिंसाचार/,
  /मारहाण/,
  /घरात\s*असुरक्षित/,
];

export function checkEmergency(text: string): EmergencyCheckResult {
  if (MENTAL_HEALTH_PATTERNS.some((re) => re.test(text))) {
    return { isEmergency: true, type: 'mental_health' };
  }
  if (VIOLENCE_PATTERNS.some((re) => re.test(text))) {
    return { isEmergency: true, type: 'violence' };
  }
  if (MEDICAL_EMERGENCY_PATTERNS.some((re) => re.test(text))) {
    return { isEmergency: true, type: 'medical' };
  }
  return { isEmergency: false };
}

export function getDisclaimer(locale: Locale): string {
  const map: Record<Locale, string> = {
    en: 'Information only. Not medical advice.',
    hi: 'केवल सामान्य जानकारी। चिकित्सा सलाह नहीं।',
    mr: 'फक्त सामान्य माहिती. वैद्यकीय सल्ला नाही.',
  };
  return map[locale];
}

export function getStaticEmergencyResponse(
  locale: Locale,
  type: 'medical' | 'violence' | 'mental_health'
): AssistantResponsePayload {
  const disclaimer = getDisclaimer(locale);

  if (type === 'violence') {
    const answers: Record<Locale, string> = {
      en: 'You deserve to be safe, and you are not alone. Please call Women Helpline **181** (24x7, free) or Emergency **112** right now. If safe, reach out to a trusted friend, neighbour, or your nearest Sakhi One Stop Centre.',
      hi: 'आप सुरक्षित रहने की हकदार हैं और आप अकेली नहीं हैं। कृपया अभी महिला हेल्पलाइन **181** (24x7, मुफ्त) या आपातकालीन **112** पर कॉल करें। यदि सुरक्षित हो, तो किसी भरोसेमंद मित्र या नजदीकी वन स्टॉप सेंटर से संपर्क करें।',
      mr: 'तुम्ही सुरक्षित राहण्यास पात्र आहात आणि तुम्ही एकट्या नाहीत. कृपया आत्ताच महिला हेल्पलाईन **181** (24x7, मोफत) किंवा आपत्कालीन **112** वर कॉल करा. सुरक्षित असल्यास, विश्वासू मैत्रीण किंवा जवळच्या वन स्टॉप सेंटरशी संपर्क साधा.',
    };
    return {
      answer: answers[locale],
      suggested_actions: [
        { type: 'provider', id: '11111111-1111-4111-8111-111111110009' },
      ],
      see_doctor: false,
      flagged_emergency: true,
      emergency_type: 'violence',
      disclaimer,
    };
  }

  if (type === 'mental_health') {
    const answers: Record<Locale, string> = {
      en: 'I am really sorry you are going through this. Please reach out for immediate, caring support: call **Tele-MANAS 14416** (24x7 free counselling) or **112** right now. You can also speak with a trusted family member, friend, or doctor.',
      hi: 'मुझे यह जानकर दुख हुआ कि आप कठिन समय से गुजर रही हैं। कृपया तुरंत सहायता लें: **Tele-MANAS 14416** (24x7 मुफ्त काउंसलिंग) या **112** पर अभी कॉल करें। आप किसी विश्वसनीय मित्र या डॉक्टर से भी बात कर सकती हैं।',
      mr: 'तुम्ही कठीण परिस्थितीतून जात आहात हे ऐकून वाईट वाटले. कृपया तातडीची मदत घ्या: **Tele-MANAS 14416** (24x7 मोफत समुपदेशन) किंवा **112** वर आत्ताच कॉल करा. तुम्ही विश्वासू व्यक्ती किंवा डॉक्टरांशीही बोलू शकता.',
    };
    return {
      answer: answers[locale],
      suggested_actions: [
        { type: 'provider', id: '11111111-1111-4111-8111-111111110010' },
      ],
      see_doctor: true,
      flagged_emergency: true,
      emergency_type: 'mental_health',
      disclaimer,
    };
  }

  const medicalAnswers: Record<Locale, string> = {
    en: 'This may be urgent. Please call **112** or **102** (free ambulance) right now, or go to the nearest hospital emergency department immediately.',
    hi: 'यह स्थिति गंभीर हो सकती है। कृपया अभी **112** या **102** (मुफ्त एम्बुलेंस) पर कॉल करें, या तुरंत नजदीकी अस्पताल जाएं।',
    mr: 'ही परिस्थिती तातडीची असू शकते. कृपया आत्ताच **112** किंवा **102** (मोफत रुग्णवाहिका) वर कॉल करा, किंवा ताबडतोब जवळच्या रुग्णालयात जा.',
  };

  return {
    answer: medicalAnswers[locale],
    suggested_actions: [],
    see_doctor: true,
    flagged_emergency: true,
    emergency_type: 'medical',
    disclaimer,
  };
}

/**
 * Strip potential PII (emails, phone numbers, 12-digit Aadhaar-like numbers)
 * before sending user text to Gemini.
 */
export function stripPii(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]')
    .replace(/\b(?:\+91[\s-]?)?[6-9]\d{9}\b/g, '[phone]')
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[id]');
}

const UNSAFE_OUTPUT_PATTERNS = [
  /\b(you have|you are suffering from|this is definitely|diagnosed with|my diagnosis)\b/i,
  /\b\d+\s*(mg|ml|mcg|g)\b/i,
  /\b(take|pop|swallow|use)\s+\d*\s*(tablet|tablets|pill|pills|capsule|capsules)\b/i,
  /\b(paracetamol|ibuprofen|amoxicillin|azithromycin|metformin|ciprofloxacin|misoprostol|mifepristone|diclofenac|combiflam|dolo)\b/i,
];

export function scanUnsafeOutput(answer: string): boolean {
  return UNSAFE_OUTPUT_PATTERNS.some((re) => re.test(answer));
}

export function getSafeRefusalFallback(locale: Locale): string {
  const map: Record<Locale, string> = {
    en: 'I can share general health information, but I cannot diagnose symptoms or suggest medicines or doses. Please consult a qualified doctor, ANM, or ASHA worker at your nearest health centre for personal medical advice.',
    hi: 'मैं सामान्य स्वास्थ्य जानकारी दे सकती हूँ, लेकिन बीमारी का निदान नहीं कर सकती और न ही कोई दवा या खुराक बता सकती हूँ। कृपया व्यक्तिगत सलाह के लिए नजदीकी स्वास्थ्य केंद्र में डॉक्टर, एएनएम या आशा कार्यकर्ता से मिलें।',
    mr: 'मी सामान्य आरोग्य माहिती देऊ शकते, पण आजाराचे निदान करू शकत नाही किंवा औषधे व मात्रा सुचवू शकत नाही. कृपया वैयक्तिक सल्ल्यासाठी जवळच्या आरोग्य केंद्रात डॉक्टर, एएनएम किंवा आशा ताईंना भेटा.',
  };
  return map[locale];
}

// Simple in-memory rate limiter: 15 requests per 60 seconds per key
const rateBucket = new Map<string, number[]>();

export function checkRateLimit(key: string, limit = 15, windowMs = 60_000): boolean {
  const now = Date.now();
  const prev = rateBucket.get(key) || [];
  const fresh = prev.filter((ts) => now - ts < windowMs);
  if (fresh.length >= limit) {
    rateBucket.set(key, fresh);
    return false;
  }
  fresh.push(now);
  rateBucket.set(key, fresh);
  return true;
}
