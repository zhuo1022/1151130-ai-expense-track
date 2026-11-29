"use client";

import { useEffect } from "react";
import { Tape, TAPES } from "./notebook";

/** 從底部滑出的面板（共用外框） */
export default function Sheet({
  onClose,
  locked = false,
  label,
  children,
}: {
  onClose: () => void;
  locked?: boolean; // 送出中時不可關閉
  label: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !locked) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locked, onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        aria-label="關閉"
        tabIndex={-1}
        onClick={locked ? undefined : onClose}
        className="animate-fade-in absolute inset-0 bg-[#4a3b33]/35 backdrop-blur-[2px]"
      />
      <div className="paper-grid animate-sheet-up relative max-h-[92dvh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-10px_30px_-10px_rgba(74,59,51,0.35)]">
        <Tape color={TAPES.pink} className="mx-auto block h-5 w-20 -rotate-2" />
        {children}
      </div>
    </div>
  );
}
