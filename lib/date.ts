// 所有日期一律以台灣時區（Asia/Taipei）計算
const TZ = "Asia/Taipei";
const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Date → "YYYY-MM-DD"（台灣時間） */
export function toDayKey(date: Date | string) {
  return dayFormatter.format(typeof date === "string" ? new Date(date) : date);
}

export function todayKey() {
  return toDayKey(new Date());
}

/** "YYYY-MM" 的第一天與下個月第一天（台灣時間），用於資料庫查詢 */
export function monthRange(month: string) {
  const [y, m] = month.split("-").map(Number);
  const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  return {
    start: new Date(`${month}-01T00:00:00+08:00`),
    end: new Date(`${next}-01T00:00:00+08:00`),
  };
}

export function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** 某月份的所有日期 key */
export function daysOfMonth(month: string) {
  const [y, m] = month.split("-").map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
}

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
export function weekdayOf(dayKey: string) {
  const [y, m, d] = dayKey.split("-").map(Number);
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

export const isMonthKey = (v: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
