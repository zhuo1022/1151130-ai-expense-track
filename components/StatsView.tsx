import { categoryMeta } from "@/lib/categories";
import { formatMoney, sumTWD, type CategoryTotal, type ExpenseRecord, type YearStats } from "@/lib/format";
import MonthlyChart from "./MonthlyChart";
import { Tape, TAPES } from "./notebook";
import Piggy from "./Piggy";

export type StatsMode = "month" | "year";

export default function StatsView({
  mode,
  onMode,
  month,
  currentMonth,
  records,
  yearStats,
  onPickMonth,
}: {
  mode: StatsMode;
  onMode: (mode: StatsMode) => void;
  month: string; // 目前檢視的 YYYY-MM
  currentMonth: string; // 今天所在的 YYYY-MM
  records: ExpenseRecord[] | undefined; // 該月紀錄；undefined = 載入中
  yearStats: YearStats | undefined; // 該年統計；undefined = 載入中
  onPickMonth: (month: string) => void;
}) {
  return (
    <section className="space-y-6 px-5 pt-3">
      <ModeSwitch mode={mode} onMode={onMode} />
      {mode === "month" ? (
        <MonthStats month={month} records={records} />
      ) : (
        <YearStatsView stats={yearStats} month={month} currentMonth={currentMonth} onPickMonth={onPickMonth} />
      )}
    </section>
  );
}

function MonthStats({ month, records }: { month: string; records: ExpenseRecord[] | undefined }) {
  if (records === undefined) return <Skeleton />;

  const expense = sumTWD(records, "expense");
  const income = sumTWD(records, "income");

  // 各分類支出（只算台幣），由大到小
  const totals = new Map<string, CategoryTotal>();
  for (const r of records) {
    if (r.type !== "expense" || r.currency !== "TWD") continue;
    const t = totals.get(r.category) ?? { category: r.category, amount: 0, count: 0 };
    t.amount += r.amount;
    t.count += 1;
    totals.set(r.category, t);
  }
  const rows = [...totals.values()].sort((a, b) => b.amount - a.amount);

  return (
    <>
      <SummaryCard
        title={`${Number(month.slice(5))} 月總支出`}
        expense={expense.total}
        income={income.total}
        extra={{ label: "筆數", value: `${records.length}` }}
      />
      <CategoryList
        title="本月各項花費"
        rows={rows}
        total={expense.total}
        emptyText="這個月還沒有支出"
        hasForeign={expense.skippedForeign || income.skippedForeign}
      />
    </>
  );
}

function YearStatsView({
  stats,
  month,
  currentMonth,
  onPickMonth,
}: {
  stats: YearStats | undefined;
  month: string;
  currentMonth: string;
  onPickMonth: (month: string) => void;
}) {
  if (stats === undefined) return <Skeleton />;

  // 月均支出：今年只算已經過的月份
  const currentYear = Number(currentMonth.slice(0, 4));
  const elapsed = stats.year === currentYear ? Number(currentMonth.slice(5)) : 12;

  return (
    <>
      <SummaryCard
        title={`${stats.year} 年總支出`}
        expense={stats.expense}
        income={stats.income}
        extra={{ label: "月均支出", value: formatMoney(stats.expense / elapsed) }}
      />
      <MonthlyChart
        key={stats.year}
        stats={stats}
        initialMonth={Number(month.slice(5))}
        monthsElapsed={elapsed}
        onPickMonth={(m) => onPickMonth(`${stats.year}-${String(m).padStart(2, "0")}`)}
      />
      <CategoryList
        title="本年度各項花費"
        rows={stats.categories}
        total={stats.expense}
        emptyText="今年還沒有支出"
        hasForeign={stats.hasForeign}
      />
    </>
  );
}

/** 月／年切換：像手帳的索引標籤 */
function ModeSwitch({ mode, onMode }: { mode: StatsMode; onMode: (mode: StatsMode) => void }) {
  const options: { value: StatsMode; label: string }[] = [
    { value: "month", label: "🗓️ 月統計" },
    { value: "year", label: "🌸 年統計" },
  ];
  return (
    <div role="tablist" className="flex gap-2 border-b-2 border-dashed border-[#e3d5c0] px-2">
      {options.map((o) => {
        const active = mode === o.value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onMode(o.value)}
            className={`font-hand -mb-0.5 flex-1 rounded-t-lg border-2 border-b-0 py-2 text-base font-bold transition ${
              active
                ? "border-[#e3d5c0] bg-[#fff3b0] text-ink"
                : "border-transparent bg-white/60 text-ink-soft hover:bg-white"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** 總覽：蜜桃色便利貼＋抱金幣的小豬 */
function SummaryCard({
  title,
  expense,
  income,
  extra,
}: {
  title: string;
  expense: number;
  income: number;
  extra: { label: string; value: string };
}) {
  const balance = income - expense;
  return (
    <div className="relative rotate-1 rounded-sm bg-[#ffe4d6] p-5 pt-6 shadow-[3px_8px_18px_-8px_rgba(242,120,79,0.55)]">
      <Tape color={TAPES.yellow} className="absolute -top-3 left-6 h-6 w-24 -rotate-3" />
      <Piggy coin className="pointer-events-none absolute -right-2 -top-6 size-24 rotate-12" />
      <p className="font-hand text-base font-bold text-ink-soft">{title}</p>
      <p className="font-hand mt-0.5 text-5xl font-bold leading-none">
        <span className="marker">{formatMoney(expense)}</span>
      </p>
      <div className="mt-5 flex gap-2">
        <Pill label="收入" value={`+${formatMoney(income)}`} tone="text-mint" rotate="-rotate-2" />
        <Pill
          label="結餘"
          value={`${balance < 0 ? "-" : ""}${formatMoney(Math.abs(balance))}`}
          tone={balance < 0 ? "text-rose" : "text-ink"}
          rotate="rotate-1"
        />
        <Pill label={extra.label} value={extra.value} tone="text-ink" rotate="-rotate-1" />
      </div>
    </div>
  );
}

function Pill({ label, value, tone, rotate }: { label: string; value: string; tone: string; rotate: string }) {
  return (
    <div className={`min-w-0 flex-1 rounded-md bg-white px-2.5 py-2 shadow-[1px_2px_0_#f0c9b4] ${rotate}`}>
      <p className="text-[11px] font-bold text-ink-soft">{label}</p>
      <p className={`font-hand truncate text-base font-bold leading-tight tracking-tight ${tone}`} title={value}>
        {value}
      </p>
    </div>
  );
}

/** 分類排行：白紙＋螢光筆長條 */
function CategoryList({
  title,
  rows,
  total,
  emptyText,
  hasForeign,
}: {
  title: string;
  rows: CategoryTotal[];
  total: number;
  emptyText: string;
  hasForeign: boolean;
}) {
  const max = rows[0]?.amount ?? 0;
  return (
    <div className="relative rounded-sm bg-white p-5 shadow-[0_10px_24px_-14px_rgba(74,59,51,0.45)]">
      <Tape color={TAPES.mint} className="absolute -right-2 -top-2 h-5 w-14 rotate-[35deg]" />
      <h2 className="font-hand text-xl font-bold">{title}</h2>
      {rows.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <span className="text-5xl">🌱</span>
          <p className="font-hand mt-3 text-lg font-bold">{emptyText}</p>
          <p className="mt-1 text-sm text-ink-soft">錢包好開心 ♪</p>
        </div>
      ) : (
        <ul className="mt-4 space-y-4">
          {rows.map((row) => {
            const meta = categoryMeta(row.category);
            const pct = total > 0 ? (row.amount / total) * 100 : 0;
            return (
              <li key={row.category} className="flex items-center gap-3">
                <span
                  className="sticker grid size-11 shrink-0 place-items-center rounded-full text-xl"
                  style={{ background: meta.bg }}
                >
                  {meta.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-hand text-lg font-bold leading-tight">
                      {row.category}
                      <span className="ml-1.5 font-sans text-xs font-semibold text-ink-soft">{row.count} 筆</span>
                    </p>
                    <p className="font-hand text-lg font-bold leading-tight">
                      {formatMoney(row.amount)}
                      <span className="ml-1.5 inline-block w-9 text-right font-sans text-xs font-bold text-ink-soft">
                        {pct < 1 ? "<1" : Math.round(pct)}%
                      </span>
                    </p>
                  </div>
                  {/* 螢光筆畫的長條 */}
                  <div
                    className="mt-1.5 h-3 rounded-full bg-[repeating-linear-gradient(90deg,#f6ece2_0_6px,transparent_6px_10px)]"
                    role="img"
                    aria-label={`${row.category} 佔支出 ${Math.round(pct)}%`}
                  >
                    <div
                      className="h-full -skew-x-12 rounded-full bg-peach/75 transition-[width] duration-500"
                      style={{ width: `${Math.max((row.amount / max) * 100, 3)}%` }}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {hasForeign && <p className="mt-4 text-xs text-ink-soft">＊外幣紀錄未計入統計</p>}
    </div>
  );
}

function Skeleton() {
  return (
    <>
      <div className="h-40 animate-pulse rounded-sm bg-[#ffe4d6]/70" />
      <div className="h-64 animate-pulse rounded-sm bg-white/70" />
    </>
  );
}
