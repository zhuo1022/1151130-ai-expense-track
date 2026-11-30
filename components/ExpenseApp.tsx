"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { daysOfMonth, shiftMonth, toDayKey, todayKey } from "@/lib/date";
import { apiFetch } from "@/lib/api";
import type { PublicUser } from "@/lib/auth";
import type { ExpenseRecord, YearData } from "@/lib/format";
import AddSheet from "./AddSheet";
import BottomNav, { type Tab } from "./BottomNav";
import DateStrip from "./DateStrip";
import DayView from "./DayView";
import EditSheet from "./EditSheet";
import { Tape, TAPES } from "./notebook";
import Piggy from "./Piggy";
import StatsView, { type StatsMode, type StatsPerson } from "./StatsView";

// 「今天」只在瀏覽器端計算，避免預渲染時的日期與使用者當下不同
const noopSubscribe = () => () => {};
function useToday() {
  return useSyncExternalStore(noopSubscribe, todayKey, () => null);
}

export default function ExpenseApp({ user }: { user: PublicUser }) {
  const today = useToday();
  const [picked, setPicked] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("day");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<ExpenseRecord | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [cache, setCache] = useState<Record<string, ExpenseRecord[]>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statsMode, setStatsMode] = useState<StatsMode>("month");
  const [yearCache, setYearCache] = useState<Record<string, YearData>>({});
  const [statsPerson, setStatsPerson] = useState<StatsPerson>(null);

  const selectedDay = picked ?? today;
  const month = selectedDay?.slice(0, 7) ?? null;
  const year = month?.slice(0, 4) ?? null;
  const yearMode = tab === "stats" && statsMode === "year";

  const fetchMonth = useCallback(
    (m: string) =>
      loadMonth(m).then(
        (records) => {
          setCache((c) => ({ ...c, [m]: records }));
          setLoadError(null);
        },
        (err: unknown) => setLoadError(err instanceof Error ? err.message : "讀取失敗"),
      ),
    [],
  );

  const fetchYear = useCallback(
    (y: string) =>
      loadYear(y).then(
        (stats) => {
          setYearCache((c) => ({ ...c, [y]: stats }));
          setLoadError(null);
        },
        (err: unknown) => setLoadError(err instanceof Error ? err.message : "讀取失敗"),
      ),
    [],
  );

  const needsLoad = month !== null && !(month in cache);
  useEffect(() => {
    if (needsLoad && month) fetchMonth(month);
  }, [needsLoad, month, fetchMonth]);

  // 年統計只在切到「年統計」時才載入
  const needsYear = yearMode && year !== null && !(year in yearCache);
  useEffect(() => {
    if (needsYear && year) fetchYear(year);
  }, [needsYear, year, fetchYear]);

  const monthRecords = month ? cache[month] : undefined;
  const byDay = useMemo(() => {
    const map: Record<string, ExpenseRecord[]> = {};
    for (const r of monthRecords ?? []) (map[toDayKey(r.date)] ??= []).push(r);
    return map;
  }, [monthRecords]);

  function changeMonth(delta: number) {
    if (!month || !selectedDay || !today) return;
    const next = shiftMonth(month, delta);
    if (next === today.slice(0, 7)) return setPicked(today);
    const days = daysOfMonth(next);
    const day = Math.min(Number(selectedDay.slice(8)), days.length);
    setPicked(days[day - 1]);
  }

  // 從年統計點某個月 → 切到該月的月統計
  function pickMonth(m: string) {
    if (!today) return;
    setPicked(m === today.slice(0, 7) ? today : `${m}-01`);
    setStatsMode("month");
  }

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  }

  // 資料有變動後，重新載入受影響的月份，以及已載入過的年統計
  async function refreshFor(records: ExpenseRecord[]) {
    const months = new Set(records.map((r) => toDayKey(r.date).slice(0, 7)));
    const years = new Set([...months].map((m) => m.slice(0, 4)));
    await Promise.all([
      ...[...months].map(fetchMonth),
      ...[...years].filter((y) => y in yearCache).map(fetchYear),
    ]);
  }

  async function handleSaved(before: ExpenseRecord, after: ExpenseRecord) {
    setEditing(null);
    await refreshFor([before, after]);
    setPicked(toDayKey(after.date));
    showToast("已更新 ✏️");
  }

  async function handleDeleted(record: ExpenseRecord) {
    setEditing(null);
    await refreshFor([record]);
    showToast("已刪除 🗑️");
  }

  async function handleAdded(records: ExpenseRecord[]) {
    setSheetOpen(false);
    if (records.length === 0) {
      showToast("這段話裡沒有找到收支喔 🤔");
      return;
    }
    await refreshFor(records);
    setPicked(toDayKey(records[0].date));
    setTab("day");
    showToast(`記好了！新增 ${records.length} 筆 🎉`);
  }

  const [y, m] = month ? month.split("-") : ["", ""];

  return (
    <div className="paper-grid relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col sm:my-6 sm:min-h-[calc(100dvh-3rem)] sm:overflow-hidden sm:rounded-[36px] sm:shadow-[0_20px_60px_-20px_rgba(120,80,50,0.35)]">
      {/* 頂部：問候＋月份切換 */}
      <header className="px-5 pb-1 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <Piggy className="size-9 shrink-0 -rotate-6" />
            <p className="font-hand min-w-0 truncate text-[15px] text-ink-soft">
              嗨，<span className="font-bold text-ink">{user.name}</span>！今天也要好好記帳喔 ✨
            </p>
          </div>
          <UserMenu user={user} />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <MonthButton label={yearMode ? "上一年" : "上個月"} onClick={() => changeMonth(yearMode ? -12 : -1)}>
              ‹
            </MonthButton>
            <h1 className="font-hand min-w-32 text-center text-[1.7rem] font-bold leading-none">
              {month ? (
                <span className="marker">
                  {y}
                  <span className="mx-0.5 text-lg text-ink-soft">年</span>
                  {!yearMode && (
                    <>
                      {Number(m)}
                      <span className="ml-0.5 text-lg text-ink-soft">月</span>
                    </>
                  )}
                </span>
              ) : (
                "　"
              )}
            </h1>
            <MonthButton label={yearMode ? "下一年" : "下個月"} onClick={() => changeMonth(yearMode ? 12 : 1)}>
              ›
            </MonthButton>
          </div>
          {today && selectedDay !== today && (
            <button
              onClick={() => setPicked(today)}
              className="font-hand rotate-2 rounded-md bg-[#fff3b0] px-3 py-1.5 text-sm font-bold shadow-[2px_3px_0_#e8d3b0] transition hover:rotate-0 active:scale-95"
            >
              回到今天
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 pb-32">
        {loadError && (
          <p className="mx-5 mb-3 rounded-sm bg-[#ffe3e3] px-4 py-3 text-sm text-rose">
            {loadError}，
            <button className="font-bold underline" onClick={() => month && fetchMonth(month)}>
              再試一次
            </button>
          </p>
        )}

        {month && selectedDay && today && (
          <>
            {tab === "day" ? (
              <>
                <DateStrip
                  month={month}
                  selectedDay={selectedDay}
                  today={today}
                  byDay={byDay}
                  onSelect={setPicked}
                />
                <DayView
                  day={selectedDay}
                  records={monthRecords ? (byDay[selectedDay] ?? []) : undefined}
                  onAdd={() => setSheetOpen(true)}
                  onEdit={setEditing}
                  currentUserId={user.id}
                />
              </>
            ) : (
              <StatsView
                mode={statsMode}
                onMode={setStatsMode}
                month={month}
                currentMonth={today.slice(0, 7)}
                records={monthRecords}
                yearData={year ? yearCache[year] : undefined}
                onPickMonth={pickMonth}
                person={statsPerson}
                onPerson={setStatsPerson}
                currentUserId={user.id}
              />
            )}
          </>
        )}
      </main>

      <BottomNav tab={tab} onTab={setTab} onAdd={() => setSheetOpen(true)} />

      {sheetOpen && <AddSheet onClose={() => setSheetOpen(false)} onAdded={handleAdded} />}
      {editing && (
        <EditSheet
          key={editing._id}
          record={editing}
          readOnly={user.role !== "admin" && editing.user?._id !== user.id}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
        />
      )}

      {toast && (
        <div className="animate-pop-in fixed left-1/2 top-6 z-50 -translate-x-1/2">
          <Tape color={TAPES.mint} className="font-hand block -rotate-2 whitespace-nowrap px-6 py-2 text-base font-bold text-ink">
            {toast}
          </Tape>
        </div>
      )}
    </div>
  );
}

async function loadMonth(month: string): Promise<ExpenseRecord[]> {
  const data = await apiFetch<{ records: ExpenseRecord[] }>(`/api/records?month=${month}`);
  return data.records;
}

function loadYear(year: string): Promise<YearData> {
  return apiFetch<YearData>(`/api/stats?year=${year}`);
}

function UserMenu({ user }: { user: PublicUser }) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  async function logout() {
    setLeaving(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.replace("/login");
    }
  }

  return (
    <div className="relative shrink-0">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="帳號選單"
        aria-expanded={open}
        className="sticker font-hand grid size-10 rotate-6 place-items-center rounded-full bg-[#ffe4d6] text-lg font-bold text-peach-deep active:scale-90"
      >
        {Array.from(user.name)[0]?.toUpperCase() ?? "?"}
      </button>
      {open && (
        <>
          <button aria-hidden tabIndex={-1} className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />
          {/* 便利貼選單 */}
          <div className="animate-fade-in absolute right-0 top-13 z-50 w-60 rotate-1 rounded-sm bg-[#fff3b0] p-2 pt-4 shadow-[3px_8px_18px_-6px_rgba(74,59,51,0.4)]">
            <Tape color={TAPES.pink} className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-3" />
            <div className="px-3 py-1">
              <p className="font-hand truncate text-lg font-bold">{user.name}</p>
              <p className="truncate text-xs text-ink-soft">{user.email}</p>
            </div>
            <Link
              href="/login"
              className="font-hand mt-1 block w-full rounded-md px-3 py-2 text-left text-base font-bold hover:bg-white/60"
            >
              🏠 回首頁
            </Link>
            <button
              onClick={logout}
              disabled={leaving}
              className="font-hand w-full rounded-md px-3 py-2 text-left text-base font-bold text-rose hover:bg-white/60 disabled:opacity-50"
            >
              {leaving ? "登出中…" : "👋 登出"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function MonthButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className="sticker font-hand grid size-8 place-items-center rounded-full bg-white text-xl font-bold leading-none text-ink-soft active:scale-90"
    >
      {children}
    </button>
  );
}
