'use client';
import { useState, useRef, useEffect } from 'react';
import type { Locale } from '@/lib/types';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import type { AssistantResponsePayload } from '@/lib/types';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  payload?: AssistantResponsePayload;
}

interface AssistantClientProps {
  locale: Locale;
  dict: Dictionary;
}

export function AssistantClient({ locale, dict }: AssistantClientProps) {
  const t = dict.assistant;
  const [consented, setConsented] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function handleSend(text?: string) {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: msg };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, locale, district: null }),
      });
      const data: AssistantResponsePayload = await res.json();

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.answer,
        payload: data,
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: locale === 'hi' ? 'क्षमा करें, अभी कनेक्ट नहीं हो सका। कृपया दोबारा प्रयास करें।' :
                 locale === 'mr' ? 'क्षमस्व, आत्ता कनेक्ट होता आले नाही. कृपया पुन्हा प्रयत्न करा.' :
                 'Sorry, could not connect right now. Please try again.',
      }]);
    } finally {
      setLoading(false);
    }
  }

  if (!consented) {
    return (
      <div className="max-w-lg mx-auto px-4 py-10 flex flex-col items-center gap-5 animate-fade-up">
        <div className="w-16 h-16 rounded-full bg-[#f2e39c] flex items-center justify-center">
          <span className="material-symbols-outlined text-[32px] text-[#2a110a]">psychology_alt</span>
        </div>
        <div className="text-center">
          <h1 className="text-headline-sm text-[#2a110a]">{t.consentTitle}</h1>
          <p className="text-body-md text-[#504441] mt-2 leading-relaxed">{t.consentBody}</p>
        </div>
        <div className="w-full p-4 rounded-2xl bg-[#f9f3e4] border border-[#d4c3be]/30 flex gap-2">
          <span className="material-symbols-outlined text-[18px] text-[#695f26] mt-0.5 shrink-0">shield_lock</span>
          <p className="text-body-sm text-[#504441]">
            {locale === 'hi' ? 'आपका संदेश Gemini को भेजने से पहले नाम और फोन नंबर हटा दिए जाते हैं।' :
             locale === 'mr' ? 'तुमचा संदेश Gemini ला पाठवण्यापूर्वी नाव आणि फोन नंबर काढला जातो.' :
             'Your name, phone number and ID are stripped before the message reaches Gemini.'}
          </p>
        </div>
        <button
          onClick={() => setConsented(true)}
          className="w-full py-3 px-6 rounded-2xl bg-[#42251d] text-white text-label-lg hover:bg-[#2a110a] transition-colors"
        >
          {t.consentButton}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto flex flex-col h-[calc(100vh-7rem)]">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-2.5 border-b border-[#d4c3be]/30">
        <img
          src="/images/sakhi-mascot.png"
          alt="Sakhi AI"
          className="w-10 h-10 rounded-full object-cover border border-[#d4c3be]"
        />
        <div>
          <p className="text-title-md text-[#2a110a]">{t.title}</p>
          <p className="text-label-sm text-[#695f26]">{t.disclaimer}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
        {messages.length === 0 && (
          <div className="flex flex-col gap-3 mt-4">
            <p className="text-body-sm text-[#504441] text-center mb-2">
              {locale === 'hi' ? 'एक प्रश्न से शुरू करें:' : locale === 'mr' ? 'एक प्रश्नाने सुरुवात करा:' : 'Start with a question:'}
            </p>
            {t.starterPrompts.map((p, i) => (
              <button
                key={i}
                onClick={() => handleSend(p)}
                className="text-left px-4 py-3 rounded-2xl bg-[#f9f3e4] border border-[#d4c3be]/30 text-body-md text-[#504441] hover:bg-[#f2e39c] hover:text-[#2a110a] transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
        )}

        {messages.map(m => (
          <div key={m.id} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
            <div className={cn(
              'max-w-[85%] px-4 py-3',
              m.payload?.flagged_emergency ? 'bubble-emergency' :
              m.role === 'user' ? 'bubble-user' : 'bubble-assistant'
            )}>
              {m.payload?.flagged_emergency && (
                <p className="text-label-md text-[#93000a] mb-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">emergency</span>
                  {t.emergencyTitle}
                </p>
              )}
              <p className="text-body-md whitespace-pre-wrap">
                {m.content.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                  part.startsWith('**') && part.endsWith('**') ? (
                    <strong key={idx} className="font-semibold text-[#2a110a]">
                      {part.slice(2, -2)}
                    </strong>
                  ) : (
                    part
                  )
                )}
              </p>

              {/* Suggested resources */}
              {m.payload?.suggested_actions && m.payload.suggested_actions.length > 0 && (
                <div className="mt-2 pt-2 border-t border-[#d4c3be]/30">
                  <p className="text-label-sm text-[#695f26] mb-1">{t.suggestedResources}</p>
                  {m.payload.suggested_actions.map((a, i) => (
                    <a
                      key={i}
                      href={a.type === 'article' ? `/${locale}/learn/${a.id}` : a.type === 'provider' ? `/${locale}/care/${a.id}` : `/${locale}/reminders`}
                      className="flex items-center gap-1 text-label-md text-[#695f26] hover:underline py-0.5"
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {a.type === 'article' ? 'menu_book' : a.type === 'provider' ? 'health_and_safety' : 'task_alt'}
                      </span>
                      {a.label || a.id}
                    </a>
                  ))}
                </div>
              )}

              {/* See doctor */}
              {m.role === 'assistant' && m.payload?.see_doctor && !m.payload?.flagged_emergency && (
                <p className="mt-2 text-label-sm text-[#695f26] flex items-center gap-1 pt-1 border-t border-[#d4c3be]/30">
                  <span className="material-symbols-outlined text-[14px]">stethoscope</span>
                  {t.seeDoctorNote}
                </p>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bubble-assistant px-4 py-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#695f26] animate-bounce [animation-delay:0s]" />
              <span className="w-2 h-2 rounded-full bg-[#695f26] animate-bounce [animation-delay:0.15s]" />
              <span className="w-2 h-2 rounded-full bg-[#695f26] animate-bounce [animation-delay:0.3s]" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Disclaimer chip */}
      <div className="px-4 py-1">
        <p className="text-label-sm text-[#504441]/70 text-center">{t.disclaimer}</p>
      </div>

      {/* Input */}
      <div className="px-4 pb-4 pt-2 border-t border-[#d4c3be]/30">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder={t.placeholder}
            maxLength={500}
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-2xl bg-[#ffffff] border border-[#d4c3be]/50 text-body-md text-[#1d1c13] placeholder:text-[#837470] focus:outline-none focus:border-[#695f26] transition-colors disabled:opacity-60"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="w-11 h-11 rounded-2xl bg-[#42251d] text-white flex items-center justify-center hover:bg-[#2a110a] transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            aria-label={t.send}
          >
            <span className="material-symbols-outlined text-[20px]">send</span>
          </button>
        </div>
      </div>
    </div>
  );
}
