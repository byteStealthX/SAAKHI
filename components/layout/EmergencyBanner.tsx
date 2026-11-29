'use client';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { Locale } from '@/lib/types';

interface EmergencyBannerProps {
  locale: Locale;
}

const HELPLINES = [
  { number: '112', label: { en: 'Emergency Police / Ambulance / Fire', hi: 'आपातकालीन पुलिस / एम्बुलेंस / अग्निशमन', mr: 'आपत्कालीन पोलीस / रुग्णवाहिका / अग्निशमन' }, icon: 'sos' },
  { number: '181', label: { en: "Women's Helpline (24x7 Free)", hi: 'महिला हेल्पलाइन (24x7 मुफ्त)', mr: 'महिला हेल्पलाईन (24x7 मोफत)' }, icon: 'support_agent' },
  { number: '102', label: { en: 'Free Ambulance – Pregnancy & Medical', hi: 'मुफ्त एम्बुलेंस – गर्भावस्था और चिकित्सा', mr: 'मोफत रुग्णवाहिका – गर्भधारणा व वैद्यकीय' }, icon: 'local_hospital' },
  { number: '14416', label: { en: 'Tele-MANAS Mental Health Support', hi: 'Tele-MANAS मानसिक स्वास्थ्य सहायता', mr: 'Tele-MANAS मानसिक आरोग्य मदत' }, icon: 'psychology' },
];

export function EmergencyBanner({ locale }: EmergencyBannerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* SOS button – always visible in top bar */}
      <button
        onClick={() => setOpen(true)}
        className="sos-pulse flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ffdad6] text-[#93000a] text-label-md font-bold transition-colors hover:bg-[#ba1a1a] hover:text-white"
        aria-label="Emergency helplines"
      >
        <span className="material-symbols-outlined text-[16px]">sos</span>
        <span className="hidden sm:inline">SOS</span>
      </button>

      {/* Modal (portaled to body so header backdrop-filter doesn't trap fixed positioning) */}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Emergency helplines"
          >
            <div
              className="absolute inset-0 bg-[#1d1c13]/60 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <div className="relative z-10 w-full max-w-sm bg-[#ffffff] rounded-3xl p-6 shadow-2xl animate-fade-up max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-headline-sm text-[#2a110a]">24×7 Emergency Helplines</h2>
                <button
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#f3eddf] text-[#504441]"
                  aria-label="Close"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
              <p className="text-body-sm text-[#504441] mb-4">Free · Confidential · India-wide</p>

              <div className="flex flex-col gap-3">
                {HELPLINES.map(({ number, label, icon }) => (
                  <a
                    key={number}
                    href={`tel:${number}`}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#f9f3e4] hover:bg-[#f2e39c] transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#ffdbd1] text-[#2a110a] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">{icon}</span>
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="text-label-lg text-[#2a110a]">{number}</span>
                      <span className="text-body-sm text-[#504441] truncate">{label[locale]}</span>
                    </div>
                    <span className="material-symbols-outlined text-[20px] text-[#695f26]">call</span>
                  </a>
                ))}
              </div>

              <p className="text-label-sm text-[#504441]/70 text-center mt-4 leading-relaxed">
                {locale === 'hi' ? 'यह जानकारी केवल आपातकालीन संदर्भ के लिए है।' :
                 locale === 'mr' ? 'ही माहिती केवळ आपत्कालीन संदर्भासाठी आहे.' :
                 'This panel is for emergency reference only.'}
              </p>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
