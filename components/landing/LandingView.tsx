import Link from 'next/link';
import type { Locale } from '@/lib/types';

interface LandingViewProps {
  locale: Locale;
}

const COPY: Record<
  Locale,
  {
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    ctaDashboard: string;
    pillarsHeading: string;
    pillars: { icon: string; title: string; desc: string }[];
    rhythmHeading: string;
    steps: { num: string; title: string; desc: string }[];
    privacyTitle: string;
    privacyDesc: string;
    sosNote: string;
  }
> = {
  en: {
    badge: 'Privacy-First Women’s Health & Empowerment',
    heroTitle: 'Care for yourself. Make space for your future.',
    heroSubtitle:
      'Trusted preventive health guides, verified free clinics, confidential AI guidance, and government schemes — in English, Hindi, and Marathi.',
    ctaPrimary: 'Start Onboarding',
    ctaSecondary: 'Open Dashboard',
    ctaDashboard: 'Find Free Care',
    pillarsHeading: 'Three pillars built around your real rhythm.',
    pillars: [
      {
        icon: 'health_and_safety',
        title: 'Health & Care',
        desc: 'Verified public hospitals, clinics, ASHA desks, and preventive check-up reminders.',
      },
      {
        icon: 'psychology_alt',
        title: 'Trusted Support',
        desc: 'Non-diagnostic Sakhi AI guide with instant 24x7 emergency helpline detection.',
      },
      {
        icon: 'work_outline',
        title: 'Career & Growth',
        desc: 'Maternity schemes (PMMVY, JSY), SHGs, micro-loans, and skill training.',
      },
    ],
    rhythmHeading: 'A gentle rhythm from day one.',
    steps: [
      {
        num: '01',
        title: 'Set your personal baseline',
        desc: 'Choose your language, district, and interests — no exact birth date or medical records stored.',
      },
      {
        num: '02',
        title: 'Receive curated care & insights',
        desc: 'Browse WHO/MoHFW health guides, track preventive check-ups, and ask Sakhi AI safely.',
      },
      {
        num: '03',
        title: 'Step into new opportunities',
        desc: 'Discover verified welfare benefits, self-help groups, and local livelihood training.',
      },
    ],
    privacyTitle: 'Your privacy is non-negotiable.',
    privacyDesc:
      'Chat history is off by default, personal identifiers are stripped before AI inference, and you can export or delete your account anytime.',
    sosNote: '24x7 Free Helplines: 112 (Emergency) · 181 (Women) · 102 (Ambulance) · 14416 (Tele-MANAS)',
  },
  hi: {
    badge: 'गोपनीयता-प्रथम महिला स्वास्थ्य एवं सशक्तिकरण',
    heroTitle: 'अपना ख्याल रखें। अपने भविष्य के लिए जगह बनाएं।',
    heroSubtitle:
      'विश्वसनीय स्वास्थ्य जानकारी, मुफ्त सरकारी क्लिनिक, सुरक्षित AI मार्गदर्शन और सरकारी योजनाएं — हिंदी, मराठी और अंग्रेज़ी में।',
    ctaPrimary: 'शुरुआत करें (Onboarding)',
    ctaSecondary: 'डैशबोर्ड खोलें',
    ctaDashboard: 'मुफ्त सेवाएं खोजें',
    pillarsHeading: 'आपकी जीवनशैली के अनुरूप तीन मजबूत स्तंभ।',
    pillars: [
      {
        icon: 'health_and_safety',
        title: 'स्वास्थ्य और देखभाल',
        desc: 'सत्यापित सरकारी अस्पताल, क्लिनिक, आशा डेस्क और नियमित जांच रिमाइंडर।',
      },
      {
        icon: 'psychology_alt',
        title: 'विश्वसनीय सहायता',
        desc: 'गोपनीय सखी AI गाइड और 24x7 आपातकालीन हेल्पलाइन सहायता।',
      },
      {
        icon: 'work_outline',
        title: 'अवसर और आत्मनिर्भरता',
        desc: 'मातृ वंदना (PMMVY), स्वयं सहायता समूह, सूक्ष्म ऋण और कौशल प्रशिक्षण।',
      },
    ],
    rhythmHeading: 'पहले दिन से सरल और सुरक्षित शुरुआत।',
    steps: [
      {
        num: '01',
        title: 'अपनी प्राथमिकताएं चुनें',
        desc: 'भाषा, जिला और रुचियां चुनें — जन्मतिथि या मेडिकल रिकॉर्ड कभी सेव नहीं होते।',
      },
      {
        num: '02',
        title: 'सही स्वास्थ्य जानकारी पाएं',
        desc: 'WHO/MoHFW गाइड पढ़ें, चेक-अप रिमाइंडर सेट करें और सखी AI से पूछें।',
      },
      {
        num: '03',
        title: 'नए अवसरों से जुड़ें',
        desc: 'सरकारी लाभ, बचत गट और रोजगार प्रशिक्षण की जानकारी पाएं।',
      },
    ],
    privacyTitle: 'आपकी गोपनीयता हमारी प्राथमिकता है।',
    privacyDesc:
      'चैट इतिहास डिफ़ॉल्ट रूप से बंद रहता है, व्यक्तिगत जानकारी AI तक नहीं भेजी जाती, और आप कभी भी अपना डेटा हटा सकती हैं।',
    sosNote: '24x7 मुफ्त हेल्पलाइन: 112 (आपातकाल) · 181 (महिला) · 102 (एम्बुलेंस) · 14416 (मानसिक स्वास्थ्य)',
  },
  mr: {
    badge: 'गोपनीयता-प्रथम महिला आरोग्य आणि सक्षमीकरण',
    heroTitle: 'स्वतःची काळजी घ्या. उज्ज्वल भविष्यासाठी पाऊल उचला.',
    heroSubtitle:
      'विश्वासार्ह आरोग्य माहिती, मोफत रुग्णालये, सुरक्षित AI मार्गदर्शन आणि शासकीय योजना — मराठी, हिंदी आणि इंग्रजीमध्ये.',
    ctaPrimary: 'सुरुवात करा (Onboarding)',
    ctaSecondary: 'डॅशबोर्ड उघडा',
    ctaDashboard: 'मोफत सेवा शोधा',
    pillarsHeading: 'तुमच्या गरजेनुसार तीन महत्त्वाचे आधारस्तंभ.',
    pillars: [
      {
        icon: 'health_and_safety',
        title: 'आरोग्य आणि काळजी',
        desc: 'तपासलेली सरकारी रुग्णालये, क्लिनिक, आशा केंद्र आणि तपासणी स्मरणपत्रे.',
      },
      {
        icon: 'psychology_alt',
        title: 'विश्वासार्ह मदत',
        desc: 'सुरक्षित सखी AI मार्गदर्शक आणि 24x7 तात्काळ हेल्पलाईन मदत.',
      },
      {
        icon: 'work_outline',
        title: 'संधी आणि स्वावलंबन',
        desc: 'मातृ वंदना (PMMVY), बचत गट, सूक्ष्म कर्ज आणि कौशल्य प्रशिक्षण.',
      },
    ],
    rhythmHeading: 'पहिल्या दिवसापासून सोपी आणि सुरक्षित सुरुवात.',
    steps: [
      {
        num: '01',
        title: 'तुमची माहिती निवडा',
        desc: 'भाषा, जिल्हा आणि आवडी निवडा — जन्मतारीख किंवा वैद्यकीय नोंदी जतन केल्या जात नाहीत.',
      },
      {
        num: '02',
        title: 'योग्य आरोग्य मार्गदर्शन मिळवा',
        desc: 'WHO/MoHFW मार्गदर्शक वाचा, तपासणी स्मरणपत्रे लावा आणि सखी AI ला विचारा.',
      },
      {
        num: '03',
        title: 'नवीन संधींपर्यंत पोहोचा',
        desc: 'शासकीय योजना, बचत गट आणि रोजगार प्रशिक्षणाची माहिती मिळवा.',
      },
    ],
    privacyTitle: 'तुमची गोपनीयता सर्वोपरी आहे.',
    privacyDesc:
      'चॅट इतिहास डिफॉल्टनुसार बंद असतो, वैयक्तिक माहिती AI ला पाठवली जात नाही, आणि तुम्ही कधीही तुमचे खाते हटवू शकता.',
    sosNote: '24x7 मोफत हेल्पलाईन: 112 (आपत्कालीन) · 181 (महिला) · 102 (रुग्णवाहिका) · 14416 (Tele-MANAS)',
  },
};

export function LandingView({ locale }: LandingViewProps) {
  const t = COPY[locale];

  return (
    <div className="min-h-screen bg-[#fff9ea] text-[#1d1c13]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#fff9ea]/90 backdrop-blur-md border-b border-[#d4c3be]/50">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href={`/${locale}`} className="flex items-center gap-2">
            <img
              src="/images/sakhi-mascot.png"
              alt="SakhiCare+"
              className="w-8 h-8 rounded-full object-cover border border-[#d4c3be]"
            />
            <span className="font-serif text-lg font-semibold text-[#2a110a]">SakhiCare+</span>
          </Link>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-full bg-[#f3eddf] p-0.5 text-xs font-semibold">
              {(['en', 'hi', 'mr'] as Locale[]).map((l) => (
                <Link
                  key={l}
                  href={`/${l}/welcome`}
                  className={`px-2.5 py-1 rounded-full transition-colors ${
                    locale === l
                      ? 'bg-[#2a110a] text-white'
                      : 'text-[#504441] hover:text-[#2a110a]'
                  }`}
                >
                  {l === 'en' ? 'EN' : l === 'hi' ? 'हि' : 'म'}
                </Link>
              ))}
            </div>
            <Link
              href={`/${locale}`}
              className="px-3.5 py-1.5 rounded-full bg-[#2a110a] text-white text-xs font-semibold hover:bg-[#42251d] transition-colors"
            >
              {t.ctaSecondary}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 py-10 sm:py-16 grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#dfe9a2] text-[#293000] text-xs font-semibold">
            <span className="material-symbols-outlined text-[15px]">verified_user</span>
            {t.badge}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#2a110a] leading-tight">
            {t.heroTitle}
          </h1>
          <p className="text-base text-[#504441] leading-relaxed">{t.heroSubtitle}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href={`/${locale}/onboarding`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#2a110a] text-white text-sm font-semibold hover:bg-[#42251d] transition-colors shadow-sm"
            >
              <span>{t.ctaPrimary}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
            <Link
              href={`/${locale}/care`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#f3eddf] text-[#2a110a] text-sm font-semibold hover:bg-[#e8e2d3] transition-colors"
            >
              <span>{t.ctaDashboard}</span>
            </Link>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="relative w-full max-w-sm rounded-3xl overflow-hidden bg-[#f9f3e4] border border-[#d4c3be]/50 shadow-md p-4">
            <img
              src="/images/botanical-lotus.png"
              alt="SakhiCare+ Lotus Wellness Illustration"
              className="w-full h-auto rounded-2xl object-cover"
            />
          </div>
        </div>
      </section>

      {/* 3 Pillars */}
      <section className="max-w-5xl mx-auto px-4 py-8">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2a110a] mb-6">
          {t.pillarsHeading}
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {t.pillars.map((p) => (
            <div
              key={p.title}
              className="rounded-2xl bg-white border border-[#d4c3be]/40 p-5 space-y-2 shadow-sm"
            >
              <div className="w-10 h-10 rounded-xl bg-[#ffdbd1] text-[#2a110a] flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">{p.icon}</span>
              </div>
              <h3 className="font-serif text-lg font-semibold text-[#2a110a]">{p.title}</h3>
              <p className="text-sm text-[#504441] leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3-Step Rhythm */}
      <section className="max-w-5xl mx-auto px-4 py-8">
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2a110a] mb-6">
          {t.rhythmHeading}
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {t.steps.map((s) => (
            <div key={s.num} className="rounded-2xl bg-[#f9f3e4] p-5 space-y-2">
              <span className="text-xs font-bold tracking-wider text-[#695f26]">{s.num}</span>
              <h3 className="font-semibold text-base text-[#2a110a]">{s.title}</h3>
              <p className="text-sm text-[#504441] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & SOS Footer */}
      <footer className="max-w-5xl mx-auto px-4 py-8 space-y-4">
        <div className="rounded-2xl bg-[#2a110a] text-[#fff9ea] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <h3 className="font-serif text-xl font-semibold">{t.privacyTitle}</h3>
            <p className="text-sm text-[#ebbcaf]">{t.privacyDesc}</p>
          </div>
          <Link
            href={`/${locale}/onboarding`}
            className="shrink-0 px-5 py-2.5 rounded-full bg-[#f2e39c] text-[#211c00] text-sm font-semibold hover:bg-[#d5c783] transition-colors text-center"
          >
            {t.ctaPrimary}
          </Link>
        </div>
        <p className="text-xs text-center text-[#504441]">{t.sosNote}</p>
      </footer>
    </div>
  );
}
