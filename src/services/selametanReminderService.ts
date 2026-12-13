import { idbSetItem } from './indexedDbService';

export const SELAMETAN_H1_REMINDERS_KEY = 'nashira.selametan.h1.reminders.v1';

export interface SelametanH1Reminder {
  id: string;
  milestoneKey: string;
  title: string;
  subjectName: string;
  eventDateISO: string;
  reminderDateISO: string;
  timeLocal: string;
  createdAt: string;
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

export function upsertSelametanH1Reminder(params: {
  milestoneKey: string;
  title: string;
  subjectName: string;
  eventDateISO: string;
  timeLocal?: string;
}): SelametanH1Reminder {
  const existing = loadSelametanH1Reminders();
  const id = `slm_h1_${params.milestoneKey}_${params.eventDateISO}`;
  const entry: SelametanH1Reminder = {
    id,
    milestoneKey: params.milestoneKey,
    title: params.title,
    subjectName: params.subjectName,
    eventDateISO: params.eventDateISO,
    reminderDateISO: computePreviousIsoDate(params.eventDateISO),
    timeLocal: params.timeLocal ?? '18:30',
    createdAt: new Date().toISOString(),
  };

  const next = [entry, ...existing.filter((r) => r.id !== id)].slice(0, 40);
  saveSelametanH1Reminders(next);
  scheduleNativeSelametanH1Reminder(entry);
  return entry;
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

    const numericId = Math.abs(
      entry.id.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7100)
    );
    bridge.scheduleItem(
      numericId,
      `Pengingat H-1 Selametan: ${entry.title}`,
      `Besok (${entry.eventDateISO}) pukul ${entry.timeLocal.replace(':', '.')} WIB · Persiapan doa & majelis untuk ${entry.subjectName}.`,
      triggerAtMillis,
      false
    );
  } catch {
    // Ignore native scheduling error when running in standard browser
  }
}

export function getActiveSelametanH1Alerts(todayISO: string): Array<SelametanH1Reminder & { isTomorrow: boolean; isToday: boolean }> {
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
