import { idbSetItem } from './indexedDbService';

export const SELAMETAN_H1_REMINDERS_KEY = 'nashira.selametan.h1.reminders.v1';
export const SELAMETAN_RECORDS_KEY = 'nashira.selametan.records.v1';

export interface SelametanH1Reminder {
  id: string;
  recordId?: string;
  milestoneKey: string;
  title: string;
  subjectName: string;
  eventDateISO: string;
  reminderDateISO: string;
  timeLocal: string;
  createdAt: string;
}

export interface SelametanDeviceCalendarEvent {
  uid: string;
  milestoneKey: string;
  title: string;
  description: string;
  dateISO: string;
  timeLocal: string;
  location: string;
}

export function computePreviousIsoDate(dateISO: string): string {
  const parsed = new Date(`${dateISO}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateISO;
  parsed.setDate(parsed.getDate() - 1);
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadSelametanH1Reminders(): SelametanH1Reminder[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SELAMETAN_H1_REMINDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as SelametanH1Reminder[]) : [];
  } catch {
    return [];
  }
}

export function saveSelametanH1Reminders(list: SelametanH1Reminder[]): void {
  const serialized = JSON.stringify(list);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SELAMETAN_H1_REMINDERS_KEY, serialized);
    } catch {
      // Ignore storage quota error
    }
    void idbSetItem(SELAMETAN_H1_REMINDERS_KEY, serialized);
    window.dispatchEvent(new CustomEvent('nashira-selametan-reminders-updated'));
  }
}

function getNumericReminderId(reminderId: string): number {
  return Math.abs(
    reminderId.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7100)
  );
}

export function upsertSelametanH1Reminder(params: {
  recordId?: string;
  milestoneKey: string;
  title: string;
  subjectName: string;
  eventDateISO: string;
  timeLocal?: string;
}): SelametanH1Reminder {
  const existing = loadSelametanH1Reminders();
  const id = params.recordId
    ? `slm_h1_${params.recordId}_${params.milestoneKey}`
    : `slm_h1_${params.milestoneKey}_${params.eventDateISO}`;
  const entry: SelametanH1Reminder = {
    id,
    recordId: params.recordId,
    milestoneKey: params.milestoneKey,
    title: params.title,
    subjectName: params.subjectName,
    eventDateISO: params.eventDateISO,
    reminderDateISO: computePreviousIsoDate(params.eventDateISO),
    timeLocal: params.timeLocal ?? '18:30',
    createdAt: new Date().toISOString(),
  };

  const next = [entry, ...existing.filter((r) => r.id !== id)].slice(0, 240);
  saveSelametanH1Reminders(next);
  scheduleNativeSelametanH1Reminder(entry);
  return entry;
}

export function replaceSelametanRemindersForRecord(
  recordId: string,
  entries: Array<{
    milestoneKey: string;
    title: string;
    subjectName: string;
    eventDateISO: string;
    timeLocal?: string;
  }>
): SelametanH1Reminder[] {
  const existing = loadSelametanH1Reminders();
  const removed = existing.filter((r) => r.recordId === recordId);
  for (const r of removed) {
    cancelNativeSelametanH1Reminder(r.id);
  }

  const nowIso = new Date().toISOString();
  const created: SelametanH1Reminder[] = entries.map((item) => ({
    id: `slm_h1_${recordId}_${item.milestoneKey}`,
    recordId,
    milestoneKey: item.milestoneKey,
    title: item.title,
    subjectName: item.subjectName,
    eventDateISO: item.eventDateISO,
    reminderDateISO: computePreviousIsoDate(item.eventDateISO),
    timeLocal: item.timeLocal ?? '18:30',
    createdAt: nowIso,
  }));

  const remaining = existing.filter((r) => r.recordId !== recordId);
  const next = [...created, ...remaining].slice(0, 240);
  saveSelametanH1Reminders(next);
  for (const entry of created) {
    scheduleNativeSelametanH1Reminder(entry);
  }
  return created;
}

export function deleteSelametanRemindersByRecord(recordId: string): SelametanH1Reminder[] {
  const existing = loadSelametanH1Reminders();
  const removed = existing.filter((r) => r.recordId === recordId);
  for (const r of removed) {
    cancelNativeSelametanH1Reminder(r.id);
  }
  const next = existing.filter((r) => r.recordId !== recordId);
  saveSelametanH1Reminders(next);
  return next;
}

function scheduleNativeSelametanH1Reminder(entry: SelametanH1Reminder): void {
  if (typeof window === 'undefined') return;
  try {
    const bridge = (window as unknown as {
      NashiraNotifications?: {
        scheduleItem?: (id: number, title: string, body: string, triggerAtMillis: number, useAdzanSound: boolean) => void;
      };
    }).NashiraNotifications;
    if (!bridge || typeof bridge.scheduleItem !== 'function') return;

    const triggerDate = new Date(`${entry.reminderDateISO}T08:00:00`);
    const triggerAtMillis = triggerDate.getTime();
    if (!Number.isFinite(triggerAtMillis) || triggerAtMillis <= Date.now()) return;

    bridge.scheduleItem(
      getNumericReminderId(entry.id),
      `Pengingat H-1 Selametan: ${entry.title}`,
      `Besok (${entry.eventDateISO}) pukul ${entry.timeLocal.replace(':', '.')} WIB · Persiapan doa & majelis untuk ${entry.subjectName}.`,
      triggerAtMillis,
      false
    );
  } catch {
    // Ignore native scheduling error when running in standard browser
  }
}

function cancelNativeSelametanH1Reminder(reminderId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const bridge = (window as unknown as {
      NashiraNotifications?: {
        cancelItem?: (id: number) => void;
      };
    }).NashiraNotifications;
    bridge?.cancelItem?.(getNumericReminderId(reminderId));
  } catch {
    // Ignore
  }
}

export function getActiveSelametanH1Alerts(
  todayISO: string
): Array<SelametanH1Reminder & { isTomorrow: boolean; isToday: boolean }> {
  const reminders = loadSelametanH1Reminders();
  return reminders
    .filter((r) => r.reminderDateISO === todayISO || r.eventDateISO === todayISO)
    .map((r) => ({
      ...r,
      isTomorrow: r.reminderDateISO === todayISO && r.eventDateISO !== todayISO,
      isToday: r.eventDateISO === todayISO,
    }))
    .sort((a, b) => a.eventDateISO.localeCompare(b.eventDateISO));
}

function escapeIcsText(raw: string): string {
  return raw
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toIcsLocalStamp(dateISO: string, timeLocal: string, addMinutes = 0): string {
  const [y, m, d] = dateISO.split('-').map((n) => parseInt(n, 10));
  const [hh, mm] = timeLocal.split(':').map((n) => parseInt(n, 10));
  const dt = new Date(
    Number.isFinite(y) ? y : 2026,
    Number.isFinite(m) ? m - 1 : 0,
    Number.isFinite(d) ? d : 1,
    Number.isFinite(hh) ? hh : 18,
    Number.isFinite(mm) ? mm : 30,
    0
  );
  if (addMinutes) {
    dt.setMinutes(dt.getMinutes() + addMinutes);
  }
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;
}

export function buildSelametanIcsCalendar(params: {
  recordId: string;
  subjectName: string;
  events: SelametanDeviceCalendarEvent[];
}): string {
  const nowUtc = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NASHIRA//Selametan Schedule 1.0//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(`Selametan · ${params.subjectName}`)}`,
  ];

  for (const ev of params.events) {
    const dtStart = toIcsLocalStamp(ev.dateISO, ev.timeLocal, 0);
    const dtEnd = toIcsLocalStamp(ev.dateISO, ev.timeLocal, 90);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.uid}@nashira.tahlil`,
      `DTSTAMP:${nowUtc}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${escapeIcsText(ev.title)}`,
      `DESCRIPTION:${escapeIcsText(ev.description)}`,
      `LOCATION:${escapeIcsText(ev.location)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Pengingat H-1: ${ev.title}`)}`,
      'TRIGGER:-P1D',
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadSelametanIcsFile(params: {
  recordId: string;
  subjectName: string;
  events: SelametanDeviceCalendarEvent[];
}): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (params.events.length === 0) return false;
  try {
    const icsContent = buildSelametanIcsCalendar(params);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const slug = params.subjectName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 32) || 'keluarga';
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `selametan-${slug}-1-1000-hari.ics`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch {
    return false;
  }
}

export function syncSelametanToDeviceCalendar(params: {
  recordId: string;
  subjectName: string;
  events: SelametanDeviceCalendarEvent[];
}): { mode: 'android-native' | 'ics-downloaded' | 'none'; count: number } {
  if (typeof window === 'undefined' || params.events.length === 0) {
    return { mode: 'none', count: 0 };
  }
  const bridge = (window as unknown as {
    NashiraAndroidCalendar?: {
      syncSelametanRecord?: (recordId: string, eventsJson: string) => string;
    };
  }).NashiraAndroidCalendar;

  if (bridge && typeof bridge.syncSelametanRecord === 'function') {
    try {
      const result = bridge.syncSelametanRecord(
        params.recordId,
        JSON.stringify(params.events)
      );
      if (result === 'synced' || result === 'permission-requested') {
        return { mode: 'android-native', count: params.events.length };
      }
    } catch {
      // Fallback to .ics below if native bridge threw
    }
  }

  const ok = downloadSelametanIcsFile(params);
  return { mode: ok ? 'ics-downloaded' : 'none', count: params.events.length };
}

export function deleteSelametanFromDeviceCalendar(recordId: string): boolean {
  if (typeof window === 'undefined') return false;
  const bridge = (window as unknown as {
    NashiraAndroidCalendar?: {
      deleteSelametanEvents?: (recordId: string) => boolean;
    };
  }).NashiraAndroidCalendar;
  if (!bridge || typeof bridge.deleteSelametanEvents !== 'function') return false;
  try {
    return Boolean(bridge.deleteSelametanEvents(recordId));
  } catch {
    return false;
  }
}
