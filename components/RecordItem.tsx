import { categoryMeta } from "@/lib/categories";
import { formatMoney, type ExpenseRecord } from "@/lib/format";
import RecorderChip from "./RecorderChip";

/** 筆記紙上的一行紀錄 */
export default function RecordItem({
  record,
  currentUserId,
  onOpen,
}: {
  record: ExpenseRecord;
  currentUserId: string;
  onOpen: () => void;
}) {
  const meta = categoryMeta(record.category);
  const income = record.type === "income";
  const isMe = record.user?._id === currentUserId;
  return (
    <li className="border-b-2 border-dashed border-line last:border-b-0">
      <button
        onClick={onOpen}
        aria-label={`${record.description || record.category}，${record.user?.name ?? "未知"}記的`}
        className="flex w-full items-center gap-3 py-3 text-left transition active:bg-[#fff8e1]"
      >
        <span
          className="sticker grid size-11 shrink-0 place-items-center rounded-full text-xl"
          style={{ background: meta.bg }}
        >
          {meta.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-hand truncate text-lg font-bold leading-snug">{record.description || record.category}</p>
          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-ink-soft">
            <RecorderChip recorder={record.user} isMe={isMe} />
            <span className="truncate">
              {record.category} · 「{record.rawText}」
            </span>
          </p>
        </div>
        <span className={`font-hand shrink-0 text-xl font-bold ${income ? "text-mint" : "text-ink"}`}>
          {income ? "+" : "-"}
          {formatMoney(record.amount, record.currency)}
        </span>
      </button>
    </li>
  );
}
