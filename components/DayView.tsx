import { weekdayOf } from "@/lib/date";
import { formatMoney, sumTWD, type ExpenseRecord } from "@/lib/format";
import Chick from "./Chick";
import { Tape, TAPES } from "./notebook";
import RecordItem from "./RecordItem";

export default function DayView({
  day,
  records,
  onAdd,
  onEdit,
  currentUserId,
}: {
  day: string;
  records: ExpenseRecord[] | undefined; // undefined = 載入中
  onAdd: () => void;
  onEdit: (record: ExpenseRecord) => void;
  currentUserId: string;
}) {
  const expense = sumTWD(records ?? [], "expense");
  const income = sumTWD(records ?? [], "income");
  const [, m, d] = day.split("-").map(Number);

  return (
    <section className="px-5">
      {/* 當日小結：黃色便利貼 */}
      <div className="relative mt-3 -rotate-1 rounded-sm bg-[#fff3b0] px-5 pb-4 pt-5 shadow-[3px_6px_14px_-6px_rgba(74,59,51,0.35)]">
        <Tape color={TAPES.pink} className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2" />
        <p className="font-hand text-base font-bold text-ink-soft">
          {m}月{d}日 週{weekdayOf(day)}
        </p>
        <div className="mt-0.5 flex flex-wrap items-end justify-between gap-2">
          <p className="font-hand text-4xl font-bold leading-none">
            {formatMoney(expense.total)}
            <span className="ml-1.5 text-base text-ink-soft">支出</span>
          </p>
          {income.total > 0 && (
            <span className="sticker font-hand rotate-2 rounded-full bg-mint-soft px-3 py-0.5 text-base font-bold text-mint">
              收入 +{formatMoney(income.total)}
            </span>
          )}
        </div>
      </div>
      {(expense.skippedForeign || income.skippedForeign) && (
        <p className="mt-2 px-2 text-xs text-ink-soft">＊外幣紀錄未計入合計</p>
      )}

      {/* 當日明細 */}
      <h2 className="font-hand mb-2 mt-7 flex items-baseline gap-2 px-1 text-xl font-bold">
        當日明細
        <span className="font-script text-lg text-peach-deep">today&apos;s list</span>
      </h2>
      {records === undefined ? (
        <Paper>
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex items-center gap-3 border-b-2 border-dashed border-line py-3 last:border-b-0">
              <span className="size-11 animate-pulse rounded-full bg-line" />
              <span className="h-4 flex-1 animate-pulse rounded bg-line" />
            </li>
          ))}
        </Paper>
      ) : records.length === 0 ? (
        <div className="flex flex-col items-center rounded-sm border-2 border-dashed border-[#e3d5c0] bg-white/70 px-6 py-8 text-center">
          <Chick egg className="size-24" />
          <p className="font-hand mt-2 text-xl font-bold">這天還沒有記帳喔</p>
          <p className="mt-1 text-sm text-ink-soft">按下面的 + 跟小幫手說說吧</p>
          <button
            onClick={onAdd}
            className="font-hand mt-4 rounded-full bg-ink px-5 py-2 text-base font-bold text-white shadow-[3px_4px_0_#e8b9a2] transition active:translate-y-0.5"
          >
            開始記帳 ✎
          </button>
        </div>
      ) : (
        <Paper>
          {records.map((r) => (
            <RecordItem key={r._id} record={r} currentUserId={currentUserId} onOpen={() => onEdit(r)} />
          ))}
        </Paper>
      )}
    </section>
  );
}

/** 白色筆記紙，角落貼一段紙膠帶 */
function Paper({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <Tape color={TAPES.mint} className="absolute -right-2 -top-2 z-10 h-5 w-14 rotate-[35deg]" />
      <ul className="rounded-sm bg-white px-4 py-1 shadow-[0_10px_24px_-14px_rgba(74,59,51,0.45)]">{children}</ul>
    </div>
  );
}
