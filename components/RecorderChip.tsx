import type { Recorder } from "@/lib/format";

// 每個人固定一個顏色（依 id 雜湊），方便一眼分辨是誰記的
const PALETTE = [
  { bg: "#FFE4D6", fg: "#C2562F" },
  { bg: "#DDEBFF", fg: "#3366B3" },
  { bg: "#E1F7D9", fg: "#3F7F2B" },
  { bg: "#EDE4FF", fg: "#6A4BB5" },
  { bg: "#FFE0EC", fg: "#B23E6C" },
  { bg: "#FFF1C9", fg: "#8A6510" },
  { bg: "#D9F4F4", fg: "#23757A" },
];

export function colorFor(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export default function RecorderChip({ recorder, isMe }: { recorder: Recorder | null; isMe: boolean }) {
  if (!recorder) {
    return <span className="shrink-0 rounded-full bg-line px-1.5 py-px text-[11px] font-bold text-ink-soft">未知</span>;
  }
  const c = colorFor(recorder._id);
  return (
    <span
      className="max-w-20 shrink-0 truncate rounded-full px-1.5 py-px text-[11px] font-bold"
      style={{ background: c.bg, color: c.fg }}
      title={recorder.name}
    >
      {isMe ? "我" : recorder.name}
    </span>
  );
}
