export type Recorder = { _id: string; name: string };

export type ExpenseRecord = {
  _id: string;
  user: Recorder | null; // 記帳人；舊資料或帳號已刪除時為 null
  rawText: string;
  type: "expense" | "income";
  amount: number;
  currency: string;
  category: string;
  description: string;
  date: string;
  createdAt: string;
};

export type CategoryTotal = { category: string; amount: number; count: number };

export type YearStats = {
  year: number;
  months: { month: number; expense: number; income: number }[]; // 1–12 月
  categories: CategoryTotal[]; // 支出分類，由大到小
  expense: number;
  income: number;
  count: number;
  hasForeign: boolean;
};

/** 記帳人已刪除（user 為 null）的紀錄統一歸在這個 key */
export const UNKNOWN_KEY = "unknown";

export function recorderKey(recorder: Recorder | null) {
  return recorder?._id ?? UNKNOWN_KEY;
}

/** 某一個人的年度統計 */
export type PersonYear = Omit<YearStats, "year"> & { user: Recorder | null };

/** /api/stats 回傳：依記帳人分開的年度統計 */
export type YearData = { year: number; people: PersonYear[] };

/** 把年度資料合成單一份統計；key 為 null 表示全部人 */
export function yearStatsFor(data: YearData, key: string | null): YearStats {
  const people = key === null ? data.people : data.people.filter((p) => recorderKey(p.user) === key);
  const months = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, expense: 0, income: 0 }));
  const categories = new Map<string, CategoryTotal>();
  let count = 0;
  let hasForeign = false;
  for (const p of people) {
    p.months.forEach((m, i) => {
      months[i].expense += m.expense;
      months[i].income += m.income;
    });
    for (const c of p.categories) {
      const t = categories.get(c.category) ?? { category: c.category, amount: 0, count: 0 };
      t.amount += c.amount;
      t.count += c.count;
      categories.set(c.category, t);
    }
    count += p.count;
    hasForeign ||= p.hasForeign;
  }
  return {
    year: data.year,
    months,
    categories: [...categories.values()].sort((a, b) => b.amount - a.amount),
    expense: months.reduce((s, m) => s + m.expense, 0),
    income: months.reduce((s, m) => s + m.income, 0),
    count,
    hasForeign,
  };
}

export function formatMoney(amount: number, currency = "TWD") {
  const n = Math.round(amount).toLocaleString("zh-TW");
  return currency === "TWD" ? `$${n}` : `${currency} ${n}`;
}

/** 加總只計算台幣；回傳是否有外幣被略過 */
export function sumTWD(records: ExpenseRecord[], type: ExpenseRecord["type"]) {
  let total = 0;
  let skippedForeign = false;
  for (const r of records) {
    if (r.type !== type) continue;
    if (r.currency === "TWD") total += r.amount;
    else skippedForeign = true;
  }
  return { total, skippedForeign };
}
