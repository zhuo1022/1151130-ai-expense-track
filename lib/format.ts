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
