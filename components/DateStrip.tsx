"use client";

import { useEffect, useRef } from "react";
import { daysOfMonth, weekdayOf } from "@/lib/date";
import type { ExpenseRecord } from "@/lib/format";

export default function DateStrip({
  month,
  selectedDay,
  today,
  byDay,
  onSelect,
}: {
  month: string;
  selectedDay: string;
  today: string;
  byDay: Record<string, ExpenseRecord[]>;
  onSelect: (day: string) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const firstScroll = useRef(true);

  // 選取的日期自動捲到中間
  useEffect(() => {
    const scroller = scrollerRef.current;
    const el = scroller?.querySelector<HTMLElement>(`[data-day="${selectedDay}"]`);
    if (!scroller || !el) return;
    scroller.scrollTo({
      left: el.offsetLeft - scroller.clientWidth / 2 + el.clientWidth / 2,
      behavior: firstScroll.current ? "instant" : "smooth",
    });
    firstScroll.current = false;
  }, [selectedDay]);

  return (
    <div ref={scrollerRef} className="no-scrollbar relative flex snap-x gap-2 overflow-x-auto px-5 pb-3 pt-4">
      {daysOfMonth(month).map((day) => {
        const selected = day === selectedDay;
        const isToday = day === today;
        const hasRecords = (byDay[day]?.length ?? 0) > 0;
        const weekday = weekdayOf(day);
        const weekend = weekday === "六" || weekday === "日";
        return (
          <button
            key={day}
            data-day={day}
            onClick={() => onSelect(day)}
            aria-pressed={selected}
            aria-label={`${Number(day.slice(5, 7))}月${Number(day.slice(8))}日${hasRecords ? "，有記帳" : ""}`}
            className={`font-hand flex w-12 shrink-0 snap-center flex-col items-center rounded-md py-2 transition active:scale-95 ${
              selected
                ? "-rotate-3 bg-[#fff3b0] shadow-[2px_3px_0_#e8d3b0]"
                : isToday
                  ? "border-2 border-dashed border-peach bg-white/90"
                  : "border border-line bg-white/90"
            }`}
          >
            <span className={`text-xs font-bold ${weekend ? "text-peach-deep" : "text-ink-soft"}`}>
              {isToday ? "今天" : weekday}
            </span>
            <span className="text-xl font-bold leading-tight">{Number(day.slice(8))}</span>
            {/* 有記帳的日子畫一顆小愛心 */}
            <span className={`h-3 text-[10px] leading-3 ${hasRecords ? "text-peach-deep" : "text-transparent"}`}>♥</span>
          </button>
        );
      })}
    </div>
  );
}
