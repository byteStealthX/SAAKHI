'use client';
import { useState, useEffect } from 'react';
import type { Locale } from '@/lib/types';
import type { Dictionary } from '@/lib/i18n/get-dictionary';
import type { UserReminder, ReminderTemplate } from '@/lib/types';
import { getLocalizedText, formatDueDate, isDueTodayOrOverdue, generateReminderIcs } from '@/lib/utils';

interface RemindersClientProps {
  locale: Locale;
  dict: Dictionary;
  templates: ReminderTemplate[];
  initialReminders: UserReminder[];
  isLoggedIn: boolean;
}

export function RemindersClient({ locale, dict, templates, initialReminders, isLoggedIn }: RemindersClientProps) {
  const t = dict.reminders;
  const [reminders, setReminders] = useState<UserReminder[]>(initialReminders);
  const [showAdd, setShowAdd] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function updateStatus(id: string, status: 'done' | 'snoozed' | 'pending') {
    if (!isLoggedIn) return;
    const payload: { status: string; due_date?: string } = { status };
    if (status === 'snoozed') {
      const d = new Date();
      d.setDate(d.getDate() + 7);
      payload.due_date = d.toISOString().slice(0, 10);
    }
    try {
      const res = await fetch(`/api/reminders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const { reminder } = await res.json();
        setReminders(prev => prev.map(r => r.id === id ? reminder : r));
      }
    } catch { /* non-fatal */ }
  }

  async function deleteReminder(id: string) {
    if (!isLoggedIn) return;
    try {
      await fetch(`/api/reminders/${id}`, { method: 'DELETE' });
      setReminders(prev => prev.filter(r => r.id !== id));
    } catch { /* non-fatal */ }
  }

  async function addReminder() {
    setError('');
    if (!selectedTemplate && !customTitle.trim()) {
      setError('Please select a check-up or enter a custom title.');
      return;
    }
    setSaving(true);
    try {
      const tpl = templates.find(t => t.id === selectedTemplate);
      const body = {
        template_id: selectedTemplate || null,
        custom_title: customTitle.trim() || null,
        due_date: dueDate,
        repeat_days: tpl?.default_interval_days || null,
      };
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const { reminder } = await res.json();
        setReminders(prev => [reminder, ...prev]);
        setShowAdd(false);
        setSelectedTemplate('');
        setCustomTitle('');
        setDueDate(new Date().toISOString().slice(0, 10));
      } else {
        const { error: { message } } = await res.json();
        setError(message);
      }
    } catch { setError('Failed to save reminder.'); }
    finally { setSaving(false); }
  }

  function downloadIcs(r: UserReminder) {
    const title = r.custom_title ||
      (r.template ? getLocalizedText(r.template.title as { en: string; hi: string; mr: string }, locale) : 'Health Check-up');
    const ics = generateReminderIcs(r.due_date, r.id);
    const blob = new Blob([ics], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sakhi-reminder-${r.id.slice(0, 8)}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const STATUS_COLORS = {
    pending: 'bg-[#f2e39c] text-[#2a110a]',
    done: 'bg-[#dfe9a2] text-[#293000]',
    snoozed: 'bg-[#eee8d9] text-[#504441]',
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-5 animate-fade-up">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-headline-md text-[#2a110a]">{t.title}</h1>
          <p className="text-body-sm text-[#504441] mt-1">{t.subtitle}</p>
        </div>
        {isLoggedIn && (
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#42251d] text-white text-label-md hover:bg-[#2a110a] transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            {t.addFromTemplate}
          </button>
        )}
      </div>

      {!isLoggedIn && (
        <div className="p-4 rounded-2xl bg-[#f9f3e4] border border-[#d4c3be]/30 text-center">
          <p className="text-body-md text-[#504441] mb-3">{t.signInPrompt}</p>
          <a href="/en/login" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#42251d] text-white text-label-md">
            <span className="material-symbols-outlined text-[16px]">login</span>
            Sign In
          </a>
        </div>
      )}

      {/* Add form */}
      {showAdd && isLoggedIn && (
        <div className="p-5 rounded-2xl bg-[#ffffff] card-shadow border border-[#d4c3be]/30 flex flex-col gap-4">
          <h2 className="text-title-md text-[#2a110a]">{t.addFromTemplate}</h2>

          <div>
            <label className="text-label-md text-[#504441] mb-1 block">{t.selectTemplate}</label>
            <select
              value={selectedTemplate}
              onChange={e => setSelectedTemplate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#f9f3e4] border border-[#d4c3be]/40 text-body-md text-[#1d1c13] focus:outline-none focus:border-[#695f26]"
            >
              <option value="">—</option>
              {templates.map(tpl => (
                <option key={tpl.id} value={tpl.id}>{getLocalizedText(tpl.title, locale)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-label-md text-[#504441] mb-1 block">{t.customTitle}</label>
            <input
              type="text"
              value={customTitle}
              onChange={e => setCustomTitle(e.target.value)}
              maxLength={120}
              placeholder={t.customTitle}
              className="w-full px-3 py-2.5 rounded-xl bg-[#f9f3e4] border border-[#d4c3be]/40 text-body-md text-[#1d1c13] focus:outline-none focus:border-[#695f26]"
            />
          </div>

          <div>
            <label className="text-label-md text-[#504441] mb-1 block">{t.dueDate}</label>
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#f9f3e4] border border-[#d4c3be]/40 text-body-md text-[#1d1c13] focus:outline-none focus:border-[#695f26]"
            />
          </div>

          {error && <p className="text-body-sm text-[#ba1a1a]">{error}</p>}

          <div className="flex gap-2">
            <button onClick={addReminder} disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-[#42251d] text-white text-label-lg hover:bg-[#2a110a] transition-colors disabled:opacity-50">
              {saving ? '...' : t.saveReminder}
            </button>
            <button onClick={() => { setShowAdd(false); setError(''); }}
              className="px-4 py-2.5 rounded-xl bg-[#eee8d9] text-[#504441] text-label-md hover:bg-[#e8e2d3] transition-colors">
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {/* Template preview (guest) */}
      {!isLoggedIn && (
        <div className="flex flex-col gap-2">
          <h2 className="text-title-md text-[#2a110a]">{t.templatesTitle}</h2>
          {templates.map(tpl => (
            <div key={tpl.id} className="p-3.5 rounded-2xl bg-[#f9f3e4] border border-[#d4c3be]/20">
              <p className="text-title-md text-[#2a110a]">{getLocalizedText(tpl.title, locale)}</p>
              <p className="text-body-sm text-[#504441] mt-0.5">{getLocalizedText(tpl.description, locale)}</p>
              {tpl.default_interval_days && (
                <p className="text-label-sm text-[#695f26] mt-1">
                  {t.everyDays.replace('{days}', String(tpl.default_interval_days))}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Reminders list */}
      {reminders.length > 0 && (
        <div className="flex flex-col gap-3">
          {reminders.map(r => {
            const title = r.custom_title ||
              (r.template ? getLocalizedText(r.template.title as { en: string; hi: string; mr: string }, locale) : '');
            const overdue = r.status === 'pending' && isDueTodayOrOverdue(r.due_date);
            return (
              <div key={r.id} className={`p-4 rounded-2xl bg-[#ffffff] card-shadow border ${overdue ? 'border-[#ba1a1a]/30' : 'border-[#d4c3be]/20'} flex flex-col gap-2`}>
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-title-md ${r.status === 'done' ? 'line-through text-[#837470]' : 'text-[#2a110a]'}`}>{title}</p>
                  <span className={`chip shrink-0 ${STATUS_COLORS[r.status]}`}>
                    {t[`status${r.status.charAt(0).toUpperCase() + r.status.slice(1) as 'Pending'|'Done'|'Snoozed'}`]}
                  </span>
                </div>
                <p className={`text-body-sm ${overdue ? 'text-[#ba1a1a]' : 'text-[#504441]'} flex items-center gap-1`}>
                  <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                  {t.due}: {formatDueDate(r.due_date, locale)}
                  {overdue && ' ⚠️'}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {r.status !== 'done' && (
                    <button onClick={() => updateStatus(r.id, 'done')}
                      className="chip bg-[#dfe9a2] text-[#293000] hover:bg-[#c3cc88]">
                      <span className="material-symbols-outlined text-[14px]">check</span>{t.markDone}
                    </button>
                  )}
                  {r.status === 'pending' && (
                    <button onClick={() => updateStatus(r.id, 'snoozed')}
                      className="chip bg-[#eee8d9] text-[#504441] hover:bg-[#e8e2d3]">
                      <span className="material-symbols-outlined text-[14px]">snooze</span>{t.snooze7d}
                    </button>
                  )}
                  <button onClick={() => downloadIcs(r)}
                    className="chip bg-[#f9f3e4] text-[#695f26] hover:bg-[#f2e39c]">
                    <span className="material-symbols-outlined text-[14px]">calendar_add_on</span>{t.exportIcs}
                  </button>
                  <button onClick={() => deleteReminder(r.id)}
                    className="chip bg-[#ffdad6] text-[#93000a] hover:bg-[#ba1a1a] hover:text-white">
                    <span className="material-symbols-outlined text-[14px]">delete</span>{t.delete}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {reminders.length === 0 && isLoggedIn && (
        <div className="text-center py-12">
          <span className="material-symbols-outlined text-[48px] text-[#d4c3be] mb-3 block">task_alt</span>
          <p className="text-body-md text-[#504441]">
            {locale === 'hi' ? 'अभी कोई रिमाइंडर नहीं है।' : locale === 'mr' ? 'अद्याप स्मरणपत्र नाही.' : 'No reminders yet.'}
          </p>
        </div>
      )}
    </div>
  );
}
