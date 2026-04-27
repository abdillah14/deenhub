import { toHijri, type HijriDate } from "../lib/hijriDate";

// ─── Islamic event type ───────────────────────────────────────────────────────
export type IslamicEvent = {
  hijriMonth: number;
  hijriDay: number;
  key: string; // i18n key suffix
};

export const ISLAMIC_EVENTS: IslamicEvent[] = [
  { hijriMonth: 1,  hijriDay: 1,  key: "newYear" },
  { hijriMonth: 1,  hijriDay: 10, key: "ashura" },
  { hijriMonth: 3,  hijriDay: 12, key: "mawlid" },
  { hijriMonth: 9,  hijriDay: 1,  key: "ramadan" },
  { hijriMonth: 9,  hijriDay: 27, key: "laylat" },
  { hijriMonth: 10, hijriDay: 1,  key: "eidFitr" },
  { hijriMonth: 12, hijriDay: 9,  key: "arafah" },
  { hijriMonth: 12, hijriDay: 10, key: "eidAdha" },
];

// ─── Get current Hijri date ───────────────────────────────────────────────────
export function getCurrentHijriDate(): HijriDate {
  return toHijri(new Date());
}

// ─── Convert any JS Date to Hijri ────────────────────────────────────────────
export function convertToHijri(date: Date): HijriDate {
  return toHijri(date);
}

// ─── Days in a Hijri month (29 or 30) ────────────────────────────────────────
// Odd months = 30 days, even months = 29 days (standard tabular calendar)
// Year 355 days (11 leap years per 30-year cycle have 355 days, rest 354)
const LEAP_YEARS_30 = new Set([2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29]);

export function isHijriLeapYear(year: number): boolean {
  return LEAP_YEARS_30.has(year % 30);
}

export function getHijriMonthDays(month: number, year: number): number {
  if (month % 2 === 1) return 30; // odd months: 30 days
  if (month === 12 && isHijriLeapYear(year)) return 30; // Dhu al-Hijjah in leap year
  return 29;
}

// ─── Convert Hijri date back to approximate Gregorian ────────────────────────
export function hijriToGregorian(hDay: number, hMonth: number, hYear: number): Date {
  // Reverse of the Umm al-Qura approximation used in toHijri
  const n = Math.floor((hYear - 1) / 30);
  const r = (hYear - 1) % 30;
  // Days elapsed in 30-year cycles
  const jd =
    1948439 - 10632 +
    n * 10631 +
    Math.ceil((11 * r + 3) / 30) +
    354 * r +
    Math.floor((6 * hMonth - 1) / 11) * 30 +
    Math.floor((5 * hMonth - 3) / 9) +
    hDay - 1;

  // JD to Gregorian
  const z = jd + 0.5;
  const a = Math.floor(z);
  const alpha = Math.floor((a - 1867216.25) / 36524.25);
  const b = a + 1 + alpha - Math.floor(alpha / 4);
  const c = b + 1524;
  const d = Math.floor((c - 122.1) / 365.25);
  const e = Math.floor(365.25 * d);
  const f = Math.floor((c - e) / 30.6001);

  const day = c - e - Math.floor(30.6001 * f);
  const month = f < 14 ? f - 1 : f - 13;
  const year = month > 2 ? d - 4716 : d - 4715;

  return new Date(year, month - 1, day);
}

// ─── Build calendar grid for a Hijri month ───────────────────────────────────
export type CalendarDay = {
  hijriDay: number;
  hijriMonth: number;
  hijriYear: number;
  gregorianDate: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: IslamicEvent[];
};

export function buildHijriCalendarGrid(
  hijriMonth: number,
  hijriYear: number
): CalendarDay[] {
  const today = new Date();
  const todayHijri = toHijri(today);
  const daysInMonth = getHijriMonthDays(hijriMonth, hijriYear);

  // Find what day of week the 1st of this Hijri month falls on
  const firstDayGregorian = hijriToGregorian(1, hijriMonth, hijriYear);
  const startDow = firstDayGregorian.getDay(); // 0=Sun

  const grid: CalendarDay[] = [];

  // Leading days from previous month
  const prevMonth = hijriMonth === 1 ? 12 : hijriMonth - 1;
  const prevYear = hijriMonth === 1 ? hijriYear - 1 : hijriYear;
  const daysInPrevMonth = getHijriMonthDays(prevMonth, prevYear);

  for (let i = startDow - 1; i >= 0; i--) {
    const hDay = daysInPrevMonth - i;
    const gDate = hijriToGregorian(hDay, prevMonth, prevYear);
    grid.push({
      hijriDay: hDay,
      hijriMonth: prevMonth,
      hijriYear: prevYear,
      gregorianDate: gDate,
      isCurrentMonth: false,
      isToday: false,
      events: [],
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const gDate = hijriToGregorian(d, hijriMonth, hijriYear);
    const isToday =
      todayHijri.day === d &&
      todayHijri.month === hijriMonth &&
      todayHijri.year === hijriYear;
    const events = ISLAMIC_EVENTS.filter(
      (e) => e.hijriMonth === hijriMonth && e.hijriDay === d
    );
    grid.push({
      hijriDay: d,
      hijriMonth,
      hijriYear,
      gregorianDate: gDate,
      isCurrentMonth: true,
      isToday,
      events,
    });
  }

  // Trailing days to complete last row
  const nextMonth = hijriMonth === 12 ? 1 : hijriMonth + 1;
  const nextYear = hijriMonth === 12 ? hijriYear + 1 : hijriYear;
  let trailing = 1;
  while (grid.length % 7 !== 0) {
    const gDate = hijriToGregorian(trailing, nextMonth, nextYear);
    grid.push({
      hijriDay: trailing,
      hijriMonth: nextMonth,
      hijriYear: nextYear,
      gregorianDate: gDate,
      isCurrentMonth: false,
      isToday: false,
      events: [],
    });
    trailing++;
  }

  return grid;
}

// ─── Get events for a given Hijri month ──────────────────────────────────────
export function getIslamicEvents(month: number, _year: number): IslamicEvent[] {
  return ISLAMIC_EVENTS.filter((e) => e.hijriMonth === month);
}

// ─── Navigate months ──────────────────────────────────────────────────────────
export function prevHijriMonth(month: number, year: number) {
  if (month === 1) return { month: 12, year: year - 1 };
  return { month: month - 1, year };
}

export function nextHijriMonth(month: number, year: number) {
  if (month === 12) return { month: 1, year: year + 1 };
  return { month: month + 1, year };
}
