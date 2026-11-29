import { Tape, TAPES } from "./notebook";

export type Tab = "day" | "stats";

export default function BottomNav({
  tab,
  onTab,
  onAdd,
}: {
  tab: Tab;
  onTab: (tab: Tab) => void;
  onAdd: () => void;
}) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:bottom-6">
      <div className="relative flex items-center justify-around rounded-md bg-white px-2 py-2 shadow-[0_10px_28px_-10px_rgba(74,59,51,0.4)]">
        {/* 兩端的紙膠帶 */}
        <Tape color={TAPES.yellow} className="absolute -left-2 -top-2 h-5 w-12 -rotate-[30deg]" />
        <Tape color={TAPES.lilac} className="absolute -right-2 -top-2 h-5 w-12 rotate-[30deg]" />

        <NavItem active={tab === "day"} icon="📒" label="明細" onClick={() => onTab("day")} />
        <div className="w-16" />
        <NavItem active={tab === "stats"} icon="📊" label="統計" onClick={() => onTab("stats")} />
        <button
          aria-label="新增記帳"
          onClick={onAdd}
          className="sticker absolute -top-7 left-1/2 grid size-16 -translate-x-1/2 -rotate-6 place-items-center rounded-full bg-gradient-to-br from-[#ffb08f] to-peach-deep text-white transition hover:rotate-0 active:scale-90"
        >
          {/* 手繪加號 */}
          <svg viewBox="0 0 24 24" className="size-8" aria-hidden>
            <path d="M12 4.5 C11.6 9, 12.3 15, 12 19.5 M4.5 12.2 C9 11.7, 15 12.4, 19.5 11.8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </nav>
  );
}

function NavItem({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`font-hand flex w-20 flex-col items-center gap-0.5 rounded-md py-1 text-base font-bold transition ${
        active ? "-rotate-2 bg-[#fff3b0] text-ink shadow-[2px_2px_0_#e8d3b0]" : "text-ink-soft"
      }`}
    >
      <span className={`text-xl transition ${active ? "scale-110" : "grayscale-[60%]"}`}>{icon}</span>
      {label}
    </button>
  );
}
