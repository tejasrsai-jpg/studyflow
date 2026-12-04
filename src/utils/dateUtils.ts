export function getLocalTodayISO(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(isoDate: string, offsetDays: number): string {
  const date = new Date(`${isoDate}T12:00:00`);
  date.setDate(date.getDate() + offsetDays);
  return getLocalTodayISO(date);
}

export function getWeekDaysForDate(
  referenceISO: string,
  weekStartsOn: 'Monday' | 'Sunday' = 'Monday',
): Array<{ iso: string; dayShort: string; dayLetter: string; dateLabel: string; isToday: boolean }> {
  const ref = new Date(`${referenceISO}T12:00:00`);
  const dayOfWeek = ref.getDay(); // 0=Sun .. 6=Sat
  const diffToStart =
    weekStartsOn === 'Monday'
      ? dayOfWeek === 0
        ? -6
        : 1 - dayOfWeek
      : -dayOfWeek;

  const start = new Date(ref);
  start.setDate(ref.getDate() + diffToStart);

  const shortNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const result = [];

  for (let i = 0; i < 7; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = getLocalTodayISO(d);
    const isToday = iso === referenceISO;
    const shortName = shortNames[d.getDay()];
    const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    result.push({
      iso,
      dayShort: isToday ? `${shortName} · Today` : shortName,
      dayLetter: shortName[0],
      dateLabel,
      isToday,
    });
  }

  return result;
}

export function formatLongDate(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortMonthDay(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatWeekdayShortDate(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatTime12h(hhmm: string): string {
  if (!hhmm) return '';
  if (hhmm.includes('AM') || hhmm.includes('PM')) return hhmm;
  const [hhStr, mmStr = '00'] = hhmm.split(':');
  const hh = Number(hhStr);
  if (Number.isNaN(hh)) return hhmm;
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${String(hour12).padStart(2, '0')}:${mmStr.padStart(2, '0')} ${suffix}`;
}

export function computeDurationHours(startTime: string, endTime: string): number {
  const [sh = 0, sm = 0] = startTime.split(':').map(Number);
  const [eh = 0, em = 0] = endTime.split(':').map(Number);
  const diffMinutes = eh * 60 + em - (sh * 60 + sm);
  return diffMinutes > 0 ? diffMinutes / 60 : 0;
}

export function formatRelativeTime(isoTimestamp: string): string {
  const ts = new Date(isoTimestamp).getTime();
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function generateUniqueId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
