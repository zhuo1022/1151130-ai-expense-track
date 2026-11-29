"use client";

import { useState } from "react";
import { postJSON } from "@/lib/api";
import type { ExpenseRecord } from "@/lib/format";
import Chick from "./Chick";
import Sheet from "./Sheet";

const EXAMPLES = [
  { text: "早餐蛋餅 45", bg: "#fff3b0", r: "-rotate-2" },
  { text: "午餐拉麵 180，飲料 60", bg: "#d9ebff", r: "rotate-1" },
  { text: "昨天搭計程車 250", bg: "#ffdfe6", r: "-rotate-1" },
  { text: "今天領薪水 45000", bg: "#dcf3d3", r: "rotate-2" },
];

export default function AddSheet({
  onClose,
  onAdded,
}: {
  onClose: () => void;
  onAdded: (records: ExpenseRecord[]) => void;
}) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (!text.trim() || loading) return;
    setLoading(true);
    setError("");
    try {
      const data = await postJSON<{ records: ExpenseRecord[] }>("/api/analyze", { text });
      onAdded(data.records);
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生錯誤");
      setLoading(false);
    }
  }

  return (
    <Sheet onClose={onClose} locked={loading} label="新增記帳">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="mt-3 flex items-center gap-3">
          <span className="sticker grid size-16 shrink-0 -rotate-6 place-items-center rounded-full bg-[#fff3b0]">
            <Chick className={`size-13 ${loading ? "animate-bounce" : ""}`} />
          </span>
          <div>
            <h2 className="font-hand text-2xl font-bold">今天花了什麼呢？</h2>
            <p className="text-sm text-ink-soft">像聊天一樣告訴我，我會幫你分類好</p>
          </div>
        </div>

        {/* 橫線筆記紙輸入框（背景線對齊 32px 行高） */}
        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
          }}
          rows={4}
          maxLength={2000}
          disabled={loading}
          placeholder="例如：午餐便當 95，晚上看電影 320"
          style={{ backgroundPosition: "0 16px" }}
          className="paper-lined font-hand mt-4 w-full resize-none rounded-sm py-4 pl-13 pr-4 text-lg leading-8 shadow-[0_8px_20px_-12px_rgba(74,59,51,0.45)] outline-none placeholder:text-ink-soft/60 focus:ring-2 focus:ring-peach/60 disabled:opacity-60"
        />

        <div className="no-scrollbar -mx-5 mt-2 flex gap-2.5 overflow-x-auto px-5 py-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.text}
              type="button"
              disabled={loading}
              onClick={() => setText((t) => (t.trim() ? `${t.trim()}，${ex.text}` : ex.text))}
              className={`sticker font-hand shrink-0 rounded-full px-3 py-1 text-base font-bold active:scale-95 ${ex.r}`}
              style={{ background: ex.bg }}
            >
              {ex.text}
            </button>
          ))}
        </div>

        {error && <p className="mt-2 rounded-sm bg-[#ffe3e3] px-4 py-2.5 text-sm text-rose">{error}</p>}

        <button
          type="submit"
          disabled={loading || !text.trim()}
          className="font-hand mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink text-xl font-bold text-white shadow-[3px_4px_0_#e8b9a2] transition active:translate-y-0.5 disabled:opacity-50"
        >
          {loading ? "小幫手思考中…" : "✨ 幫我記下來"}
        </button>
      </form>
    </Sheet>
  );
}
