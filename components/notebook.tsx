// 手帳風共用元件：紙膠帶、活頁筆記紙、品牌 logo（字型變數在 app/layout.tsx 全站載入）
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import Piggy from "./Piggy";

/** 手帳風整頁的最外層：方格紙背景 */
export const notebookPageClass = "paper-grid relative min-h-dvh overflow-x-hidden";

export const TAPES = {
  pink: "#f7c4c8",
  mint: "#bfe5d4",
  yellow: "#fbe39a",
  blue: "#c9dcf6",
  lilac: "#dccff5",
};

export function Tape({ color, className = "", children }: { color: string; className?: string; children?: React.ReactNode }) {
  return (
    <span aria-hidden={children ? undefined : true} className={`washi ${className}`} style={{ backgroundColor: color }}>
      {children}
    </span>
  );
}

/** 活頁筆記紙：橫線＋紅色邊線＋活頁孔，上方貼紙膠帶 */
export function NotebookCard({
  children,
  tape = TAPES.pink,
  sticker,
  className = "",
}: {
  children: React.ReactNode;
  tape?: string;
  sticker?: React.ReactNode; // 右上角的貼紙
  className?: string;
}) {
  return (
    <div className={`relative w-full ${className}`}>
      <Tape color={tape} className="absolute -top-3 left-1/2 z-10 h-7 w-32 -translate-x-1/2 -rotate-2" />
      {sticker && (
        <span aria-hidden className="sticker absolute -right-3 -top-4 z-10 grid size-14 rotate-12 place-items-center rounded-full bg-[#fff3b0] text-2xl">
          {sticker}
        </span>
      )}
      <div className="paper-lined relative rounded-sm py-8 pl-14 pr-6 shadow-[0_18px_40px_-18px_rgba(74,59,51,0.45)] sm:pr-8 [&_h2]:font-hand [&_h2]:text-3xl [&_h2]:font-bold">
        <div aria-hidden className="absolute inset-y-6 left-3 flex flex-col justify-around">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} className="size-3.5 rounded-full bg-[#efe5d6] shadow-[inset_0_1px_2px_rgba(74,59,51,0.25)]" />
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}

/** 品牌 logo：Q 版小豬貼紙＋名稱 */
export function BrandLogo() {
  return (
    <Link href="/login" className="flex items-center gap-2.5">
      <span className="sticker grid size-12 -rotate-6 place-items-center rounded-full bg-[#fff0f3]">
        <Piggy className="size-10" />
      </span>
      <span className="leading-none">
        <span className="font-hand block text-xl font-bold">{BRAND.name}</span>
        <span className="font-script block text-sm text-peach-deep">{BRAND.english}</span>
      </span>
    </Link>
  );
}

/** 手繪波浪底線 */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none" className={className}>
      <path
        d="M2 7 Q 15 1, 28 7 T 54 7 T 80 7 T 106 7 T 132 7 T 158 7 T 184 7 T 198 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NotebookFooter() {
  return (
    <footer className="relative z-10 pb-[max(2rem,env(safe-area-inset-bottom))] text-center">
      <p className="font-script flex items-center justify-center gap-1 text-xl font-bold text-ink-soft">
        made with <Piggy className="inline size-6" /> &amp; ✨
      </p>
      <p className="font-hand text-sm text-ink-soft">{BRAND.name} · 認真記好每一筆</p>
    </footer>
  );
}
