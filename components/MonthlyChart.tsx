"use client";

import { useState } from "react";
import { formatMoney, type YearStats } from "@/lib/format";
import { Tape, TAPES } from "./notebook";

/** 年度 12 個月支出長條圖：點一下長條看該月數字，再按按鈕跳到該月統計 */
export default function MonthlyChart({
  stats,
  initialMonth,
  monthsElapsed,
  onPickMonth,
}: {
  stats: YearStats;
  initialMonth: number;
  monthsElapsed: number;
  onPickMonth: (month: number) => void;
}) {
  const [active, setActive] = useState(initialMonth);
  const max = Math.max(...stats.months.map((m) => m.expense), 1);
  const avg = stats.expense / monthsElapsed;
  const activeData = stats.months[active - 1];

  return (
    <div className="relative rounded-sm bg-white p-5 shadow-[0_10px_24px_-14px_rgba(74,59,51,0.45)]">
      <Tape color={TAPES.pink} className="absolute -left-2 -top-2 h-5 w-14 -rotate-[35deg]" />
      <div className="flex items-baseline justify-between">
        <h2 className="font-hand text-xl font-bold">每月支出</h2>
        {stats.expense > 0 && (
          <span className="flex items-center gap-1.5 text-xs font-bold text-ink-soft">
            <span className="inline-block w-4 border-t-2 border-dashed border-ink-soft/50" />
            月均 {formatMoney(avg)}
          </span>
        )}
      </div>

      {/* 長條區 */}
      <div className="relative mt-16 h-36">
        {stats.expense > 0 && (
          <div
            className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-ink-soft/35"
            style={{ bottom: `${(avg / max) * 100}%` }}
          />
        )}
        <div className="absolute inset-0 flex items-end gap-1 border-b-2 border-line">
          {stats.months.map((m) => {
            const isActive = m.month === active;
            const h = m.expense > 0 ? Math.max((m.expense / max) * 100, 2) : 0;
            return (
              <button
                key={m.month}
                onClick={() => setActive(m.month)}
                aria-label={`${m.month} 月支出 ${formatMoney(m.expense)}`}
                aria-pressed={isActive}
                className="group relative flex h-full flex-1 flex-col items-center justify-end"
              >
                {isActive && (
                  <span
                    className="font-hand absolute z-20 -translate-y-full -rotate-3 whitespace-nowrap rounded-sm bg-[#fff3b0] px-1.5 py-0.5 text-sm font-bold text-ink shadow-[1px_2px_0_#e8d3b0]"
                    style={{ bottom: `calc(${h}% + 6px)` }}
                  >
                    {formatMoney(m.expense)}
                  </span>
                )}
                <span
                  className={`w-full max-w-5 rounded-t-md transition-all duration-500 ${
                    isActive ? "bg-peach-deep" : "bg-peach/45 group-hover:bg-peach/70"
                  }`}
                  style={{ height: `${h}%` }}
                />
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-1.5 flex gap-1">
        {stats.months.map((m) => (
          <span
            key={m.month}
            className={`font-hand flex-1 text-center text-sm font-bold ${
              m.month === active ? "text-peach-deep" : "text-ink-soft"
            }`}
          >
            {m.month}
          </span>
        ))}
      </div>

      {/* 選取月份的摘要 */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-sm border-2 border-dashed border-[#e3d5c0] bg-[#fffdf6] px-4 py-3">
        <div className="text-sm">
          <p className="font-hand text-lg font-bold leading-tight">{active} 月</p>
          <p className="text-xs font-semibold text-ink-soft">
            支出 {formatMoney(activeData.expense)}・收入 {formatMoney(activeData.income)}
          </p>
        </div>
        <button
          onClick={() => onPickMonth(active)}
          className="font-hand shrink-0 rotate-2 rounded-md bg-[#fff3b0] px-3 py-1.5 text-sm font-bold shadow-[2px_3px_0_#e8d3b0] transition hover:rotate-0 active:scale-95"
        >
          看 {active} 月統計 ›
        </button>
      </div>
    </div>
  );
}
