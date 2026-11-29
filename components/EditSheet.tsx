"use client";

import { useState } from "react";
import { apiFetch, postJSON } from "@/lib/api";
import { CATEGORIES, CATEGORY_META, categoryMeta, type Category } from "@/lib/categories";
import { toDayKey } from "@/lib/date";
import type { ExpenseRecord } from "@/lib/format";
import Sheet from "./Sheet";

export default function EditSheet({
  record,
  readOnly,
  onClose,
  onSaved,
  onDeleted,
}: {
  record: ExpenseRecord;
  readOnly: boolean; // 別人記的帳：只能看不能改
  onClose: () => void;
  onSaved: (before: ExpenseRecord, after: ExpenseRecord) => void;
  onDeleted: (record: ExpenseRecord) => void;
}) {
  const [type, setType] = useState(record.type);
  const [amount, setAmount] = useState(String(record.amount));
  const [category, setCategory] = useState<Category>(
    (CATEGORIES as readonly string[]).includes(record.category) ? (record.category as Category) : "其他",
  );
  const [description, setDescription] = useState(record.description);
  const [date, setDate] = useState(toDayKey(record.date));
  const [busy, setBusy] = useState<"save" | "delete" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  const amountNum = Number(amount);
  const valid = amount.trim() !== "" && Number.isFinite(amountNum) && amountNum > 0 && date !== "";

  async function save() {
    if (readOnly || !valid || busy) return;
    setBusy("save");
    setError("");
    try {
      const data = await postJSON<{ record: ExpenseRecord }>(
        `/api/records/${record._id}`,
        { type, amount: amountNum, category, description: description.trim(), date },
        "PATCH",
      );
      onSaved(record, data.record);
    } catch (err) {
      setError(err instanceof Error ? err.message : "更新失敗");
      setBusy(null);
    }
  }

  async function remove() {
    if (busy) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy("delete");
    setError("");
    try {
      await apiFetch(`/api/records/${record._id}`, { method: "DELETE" });
      onDeleted(record);
    } catch (err) {
      setError(err instanceof Error ? err.message : "刪除失敗");
      setBusy(null);
      setConfirmDelete(false);
    }
  }

  const meta = categoryMeta(category);

  return (
    <Sheet onClose={onClose} locked={busy !== null} label={readOnly ? "紀錄明細" : "編輯紀錄"}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        {/* 標題 */}
        <div className="mt-3 flex items-center gap-3">
          <span
            className="sticker grid size-14 shrink-0 -rotate-6 place-items-center rounded-full text-3xl transition-colors"
            style={{ background: meta.bg }}
          >
            {meta.emoji}
          </span>
          <div className="min-w-0">
            <h2 className="font-hand flex flex-wrap items-baseline gap-x-2 text-2xl font-bold">
              {readOnly ? "紀錄明細" : "編輯紀錄"}
              <span className="font-sans text-xs font-bold text-ink-soft">由 {record.user?.name ?? "未知"} 記錄</span>
            </h2>
            <p className="truncate text-sm text-ink-soft">原句：「{record.rawText}」</p>
          </div>
        </div>

        <fieldset disabled={readOnly} className="min-w-0 disabled:opacity-80">
          {/* 支出 / 收入：索引標籤 */}
          <div className="mt-5 flex gap-2 border-b-2 border-dashed border-[#e3d5c0] px-2">
            {(
              [
                { value: "expense", label: "支出", active: "bg-[#ffe4d6] text-peach-deep" },
                { value: "income", label: "收入", active: "bg-mint-soft text-mint" },
              ] as const
            ).map((o) => (
              <button
                key={o.value}
                type="button"
                aria-pressed={type === o.value}
                onClick={() => setType(o.value)}
                className={`font-hand -mb-0.5 flex-1 rounded-t-lg border-2 border-b-0 py-1.5 text-lg font-bold transition ${
                  type === o.value ? `border-[#e3d5c0] ${o.active}` : "border-transparent bg-white/60 text-ink-soft"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>

          {/* 金額：寫在白紙上 */}
          <label className="mt-4 flex items-center gap-2 rounded-sm bg-white px-4 py-2 shadow-[0_8px_20px_-12px_rgba(74,59,51,0.45)] focus-within:ring-2 focus-within:ring-peach/60">
            <span className={`font-hand text-3xl font-bold ${type === "income" ? "text-mint" : "text-peach-deep"}`}>
              {record.currency === "TWD" ? "$" : record.currency}
            </span>
            <input
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
              aria-label="金額"
              className="font-hand w-full border-b-2 border-dashed border-line bg-transparent text-4xl font-bold outline-none"
            />
          </label>

          {/* 分類：貼紙 */}
          <p className="font-hand mb-2 mt-5 px-1 text-base font-bold text-ink-soft">分類</p>
          <div className="grid grid-cols-5 gap-2">
            {CATEGORIES.map((c, i) => {
              const selected = c === category;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(c)}
                  className={`font-hand flex flex-col items-center gap-1 rounded-md py-2 text-sm font-bold transition active:scale-95 ${
                    selected
                      ? `bg-[#fff3b0] text-ink shadow-[2px_3px_0_#e8d3b0] ${i % 2 ? "rotate-2" : "-rotate-2"}`
                      : "text-ink-soft"
                  }`}
                >
                  <span
                    className="sticker grid size-10 place-items-center rounded-full text-lg"
                    style={{ background: CATEGORY_META[c].bg }}
                  >
                    {CATEGORY_META[c].emoji}
                  </span>
                  {c}
                </button>
              );
            })}
          </div>

          {/* 描述 & 日期 */}
          <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">
            <label className="block">
              <span className="font-hand mb-1 block px-1 text-base font-bold text-ink-soft">描述</span>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={100}
                placeholder="例如：午餐拉麵"
                className="font-hand w-full rounded-sm border-2 border-line bg-white px-3 py-2 text-lg outline-none focus:border-peach"
              />
            </label>
            <label className="block">
              <span className="font-hand mb-1 block px-1 text-base font-bold text-ink-soft">日期</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-sm border-2 border-line bg-white px-3 py-2.5 outline-none focus:border-peach"
              />
            </label>
          </div>
        </fieldset>

        {error && <p className="mt-3 rounded-sm bg-[#ffe3e3] px-4 py-2.5 text-sm text-rose">{error}</p>}

        {/* 動作 */}
        {readOnly ? (
          <div className="mt-5">
            <p className="font-hand relative mb-4 -rotate-1 rounded-sm bg-[#fff3b0] px-4 py-3 text-center text-base font-bold shadow-[2px_4px_10px_-4px_rgba(74,59,51,0.35)]">
              🔒 這筆是 {record.user?.name ?? "其他人"} 記的，只有本人可以修改
            </p>
            <button
              type="button"
              onClick={onClose}
              className="font-hand h-14 w-full rounded-full bg-white text-xl font-bold text-ink shadow-[3px_4px_0_#e3d5c0] transition active:translate-y-0.5"
            >
              關閉
            </button>
          </div>
        ) : (
          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={remove}
              onBlur={() => setConfirmDelete(false)}
              disabled={busy !== null}
              className={`font-hand h-14 shrink-0 rounded-full px-5 text-lg font-bold transition active:translate-y-0.5 disabled:opacity-50 ${
                confirmDelete ? "bg-rose text-white shadow-[3px_4px_0_#c9505a]" : "bg-[#ffe3e3] text-rose shadow-[3px_4px_0_#f3c2c2]"
              }`}
            >
              {busy === "delete" ? "刪除中…" : confirmDelete ? "確定刪除？" : "🗑️ 刪除"}
            </button>
            <button
              type="submit"
              disabled={!valid || busy !== null}
              className="font-hand h-14 flex-1 rounded-full bg-ink text-xl font-bold text-white shadow-[3px_4px_0_#e8b9a2] transition active:translate-y-0.5 disabled:opacity-50"
            >
              {busy === "save" ? "儲存中…" : "儲存 ✓"}
            </button>
          </div>
        )}
      </form>
    </Sheet>
  );
}
