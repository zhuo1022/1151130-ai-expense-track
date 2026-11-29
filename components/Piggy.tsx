/** 豬豬帳本吉祥物：Q 版小豬（可選擇抱著金幣） */
export default function Piggy({
  className = "",
  coin = false,
  title,
}: {
  className?: string;
  coin?: boolean;
  title?: string; // 有傳才會被讀屏念出來，否則視為裝飾
}) {
  const line = "#e07f98";
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {/* 耳朵 */}
      <g stroke={line} strokeWidth="3" strokeLinejoin="round">
        <path d="M20 48 C13 22, 30 12, 45 26 C37 32, 28 39, 20 48 Z" fill="#ffb8c6" />
        <path d="M100 48 C107 22, 90 12, 75 26 C83 32, 92 39, 100 48 Z" fill="#ffb8c6" />
      </g>
      <path d="M26 40 C23 27, 31 21, 39 28 C34 32, 30 36, 26 40 Z" fill="#ff93ab" />
      <path d="M94 40 C97 27, 89 21, 81 28 C86 32, 90 36, 94 40 Z" fill="#ff93ab" />

      {/* 圓滾滾的頭 */}
      <ellipse cx="60" cy="67" rx="45" ry="40" fill="#ffcad5" stroke={line} strokeWidth="3" />
      {/* 頭頂一撮毛 */}
      <path d="M54 29 Q57 21 61 27 Q64 21 67 28" fill="none" stroke={line} strokeWidth="2.5" strokeLinecap="round" />
      {/* 臉上的光澤 */}
      <ellipse cx="38" cy="44" rx="9" ry="5" fill="#ffffff" opacity="0.55" transform="rotate(-25 38 44)" />

      {/* 閃亮大眼睛 */}
      <ellipse cx="41" cy="62" rx="6" ry="7.5" fill="#4a3b33" />
      <ellipse cx="79" cy="62" rx="6" ry="7.5" fill="#4a3b33" />
      <circle cx="43.3" cy="58.6" r="2.4" fill="#ffffff" />
      <circle cx="81.3" cy="58.6" r="2.4" fill="#ffffff" />
      <circle cx="39.4" cy="65.6" r="1.1" fill="#ffffff" />
      <circle cx="77.4" cy="65.6" r="1.1" fill="#ffffff" />

      {/* 腮紅 */}
      <ellipse cx="27" cy="78" rx="8.5" ry="5" fill="#ff8fa8" opacity="0.55" />
      <ellipse cx="93" cy="78" rx="8.5" ry="5" fill="#ff8fa8" opacity="0.55" />

      {/* 豬鼻子 */}
      <ellipse cx="60" cy="81" rx="16" ry="11.5" fill="#ffadbf" stroke={line} strokeWidth="2.5" />
      <ellipse cx="54" cy="81" rx="2.8" ry="4.2" fill="#c2607a" />
      <ellipse cx="66" cy="81" rx="2.8" ry="4.2" fill="#c2607a" />
      {/* 微笑 */}
      <path d="M54 96 Q60 101 66 96" fill="none" stroke="#c2607a" strokeWidth="2.5" strokeLinecap="round" />

      {coin && (
        <g transform="rotate(14 99 96)">
          <circle cx="99" cy="96" r="15" fill="#ffd45c" stroke="#e0a528" strokeWidth="3" />
          <circle cx="99" cy="96" r="9.5" fill="none" stroke="#e8b33b" strokeWidth="2" />
          <text x="99" y="101.5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#b9831a" fontFamily="system-ui, sans-serif">
            $
          </text>
          {/* 小手抱住金幣 */}
          <ellipse cx="86" cy="101" rx="5" ry="4" fill="#ffcad5" stroke={line} strokeWidth="2.5" />
        </g>
      )}
    </svg>
  );
}
