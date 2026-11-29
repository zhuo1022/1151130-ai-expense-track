/** 記帳小幫手：Q 版小雞（egg = 從蛋殼裡探出頭） */
export default function Chick({
  className = "",
  egg = false,
  title,
}: {
  className?: string;
  egg?: boolean;
  title?: string;
}) {
  const line = "#e3a92f";
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {/* 小腳 */}
      {!egg && (
        <g stroke="#e07b28" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M48 104 L48 112 M44 112 L52 112" />
          <path d="M72 104 L72 112 M68 112 L76 112" />
        </g>
      )}

      {/* 翅膀（畫在身體後面，只露出一點） */}
      <ellipse cx="22" cy="76" rx="9" ry="13" fill="#ffd34d" stroke={line} strokeWidth="3" transform="rotate(25 22 76)" />
      <ellipse cx="98" cy="76" rx="9" ry="13" fill="#ffd34d" stroke={line} strokeWidth="3" transform="rotate(-25 98 76)" />

      {/* 圓滾滾的身體 */}
      <ellipse cx="60" cy="68" rx="40" ry="38" fill="#ffe17a" stroke={line} strokeWidth="3" />
      {/* 頭頂呆毛 */}
      <path
        d="M55 31 C50 20, 58 15, 60 25 C62 14, 72 17, 65 31"
        fill="#ffe17a"
        stroke={line}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* 光澤 */}
      <ellipse cx="42" cy="46" rx="9" ry="5" fill="#ffffff" opacity="0.6" transform="rotate(-25 42 46)" />

      {/* 閃亮大眼睛 */}
      <ellipse cx="45" cy="62" rx="5.5" ry="7" fill="#4a3b33" />
      <ellipse cx="75" cy="62" rx="5.5" ry="7" fill="#4a3b33" />
      <circle cx="47.2" cy="58.8" r="2.2" fill="#ffffff" />
      <circle cx="77.2" cy="58.8" r="2.2" fill="#ffffff" />
      <circle cx="43.6" cy="65.4" r="1" fill="#ffffff" />
      <circle cx="73.6" cy="65.4" r="1" fill="#ffffff" />

      {/* 腮紅 */}
      <ellipse cx="33" cy="76" rx="7" ry="4.5" fill="#ff9e9e" opacity="0.6" />
      <ellipse cx="87" cy="76" rx="7" ry="4.5" fill="#ff9e9e" opacity="0.6" />

      {/* 小嘴巴 */}
      <path d="M53 72 Q60 65 67 72 Q60 80 53 72 Z" fill="#ffa24a" stroke="#e07b28" strokeWidth="2" strokeLinejoin="round" />
      <path d="M54 72 Q60 74.5 66 72" fill="none" stroke="#e07b28" strokeWidth="1.5" strokeLinecap="round" />

      {/* 蛋殼 */}
      {egg && (
        <g>
          <path
            d="M14 84 L24 75 L34 85 L44 75 L54 85 L64 75 L74 85 L84 75 L94 85 L106 77 C109 101, 91 116, 60 116 C29 116, 11 101, 14 84 Z"
            fill="#fffdf6"
            stroke="#d9c8ae"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <ellipse cx="38" cy="100" rx="4" ry="3" fill="#f3e6d0" />
          <ellipse cx="78" cy="104" rx="5" ry="3.5" fill="#f3e6d0" />
          <ellipse cx="62" cy="96" rx="2.5" ry="2" fill="#f3e6d0" />
        </g>
      )}
    </svg>
  );
}
