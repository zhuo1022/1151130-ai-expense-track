import Link from "next/link";
import { CATEGORY_META } from "@/lib/categories";
import Chick from "./Chick";
import { BrandLogo, NotebookCard, NotebookFooter, notebookPageClass, Squiggle, Tape, TAPES } from "./notebook";
import Piggy from "./Piggy";
import RecorderChip from "./RecorderChip";

const STEPS = [
  { title: "說一句話", text: "像傳訊息一樣輸入「午餐拉麵 180，搭計程車 250」，不用選分類、不用填表。", note: "超簡單！" },
  { title: "AI 幫你分好", text: "小幫手自動拆成多筆，判斷金額、類別、日期，連「昨天」都會換算。", note: "好聰明" },
  { title: "大家一起看", text: "家人、室友共用一本帳，每筆都標上是誰記的，月底對帳不吵架。", note: "和平 ♡" },
];

const NOTES = [
  { emoji: "✨", title: "一句話記帳", text: "一次輸入多筆收支，AI 自動拆分、分類。", bg: "#fff3b0", tape: TAPES.pink, rotate: "-rotate-2" },
  { emoji: "👥", title: "多人共同帳本", text: "成員都看得到全部紀錄，誰記的一眼就知道。", bg: "#d9ebff", tape: TAPES.yellow, rotate: "rotate-1" },
  { emoji: "📊", title: "月／年統計", text: "各項花費排行、每月支出長條圖，錢花去哪很清楚。", bg: "#ffdfe6", tape: TAPES.mint, rotate: "-rotate-1" },
  { emoji: "🗓️", title: "滑動看每一天", text: "日期列左右滑，有記帳的日子會有小圓點。", bg: "#dcf3d3", tape: TAPES.lilac, rotate: "rotate-2" },
  { emoji: "✏️", title: "隨時修改", text: "AI 分錯了？點一下就能改金額、分類、日期。", bg: "#ece3ff", tape: TAPES.blue, rotate: "-rotate-1" },
  { emoji: "🔒", title: "只有本人能改", text: "大家都看得到，但只有記帳的人能修改或刪除。", bg: "#ffe6cf", tape: TAPES.pink, rotate: "rotate-1" },
];

export default function Landing({ navAction, loginCard }: { navAction: React.ReactNode; loginCard: React.ReactNode }) {
  return (
    <div className={notebookPageClass}>
      {/* 導覽列 */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8">
        <BrandLogo />
        <nav className="flex items-center gap-1 text-sm font-bold sm:gap-3">
          <a href="#how" className="font-hand hidden px-2 py-2 text-base text-ink-soft hover:text-ink sm:block">
            怎麼用
          </a>
          <a href="#features" className="font-hand hidden px-2 py-2 text-base text-ink-soft hover:text-ink sm:block">
            功能
          </a>
          {navAction}
        </nav>
      </header>

      <main className="relative z-10">
        {/* ===== Hero ===== */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-24 lg:pt-14">
          <div className="text-center lg:text-left">
            <Tape color={TAPES.mint} className="font-script inline-block -rotate-3 px-5 py-1 text-lg font-bold text-ink">
              ✎ my money diary
            </Tape>
            <h1 className="font-hand mt-5 text-[2.75rem] font-bold leading-[1.2] sm:text-6xl">
              說一句話，
              <br />
              <span className="relative inline-block">
                <span className="marker">帳就記好了</span>
                <Squiggle className="absolute -bottom-3 left-0 h-4 w-full text-peach" />
              </span>
              <span className="font-script ml-2 align-top text-3xl text-peach-deep sm:text-4xl">~♪</span>
            </h1>
            <p className="mx-auto mt-7 max-w-lg text-base leading-relaxed text-ink-soft sm:text-lg lg:mx-0">
              輸入「午餐拉麵 180，搭計程車 250」，AI 自動拆成兩筆、分好類別。和家人、室友共用一本帳，誰記的一目了然。
            </p>

            {/* 貼紙 */}
            <ul className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
              {[
                { t: "免手動分類", e: "✨", bg: "#fff3b0", r: "-rotate-3" },
                { t: "多人共用", e: "👥", bg: "#d9ebff", r: "rotate-2" },
                { t: "月／年統計", e: "📊", bg: "#ffdfe6", r: "-rotate-1" },
              ].map((s) => (
                <li
                  key={s.t}
                  className={`sticker font-hand flex items-center gap-1.5 rounded-full px-4 py-1.5 text-base font-bold ${s.r}`}
                  style={{ background: s.bg }}
                >
                  {s.e} {s.t}
                </li>
              ))}
            </ul>
          </div>

          {/* 登入：活頁筆記紙 */}
          <div id="login" className="mx-auto w-full max-w-md scroll-mt-8">
            <NotebookCard sticker={<Chick className="size-11" />}>
              {loginCard}
            </NotebookCard>
          </div>
        </section>

        <CutLine />

        {/* ===== 怎麼用 ===== */}
        <section id="how" className="scroll-mt-8 py-16 lg:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20">
            <div>
              <SectionTitle eyebrow="how it works" title="今天的待辦：記帳 ✓" />
              <ol className="paper-lined mt-8 space-y-1 rounded-sm py-5 pl-14 pr-5 shadow-[0_10px_30px_-16px_rgba(74,59,51,0.4)]">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="relative py-3">
                    {/* 手繪勾選框 */}
                    <span className="absolute -left-10 top-3.5 grid size-6 place-items-center rounded-[6px] border-2 border-ink/70 bg-white text-base font-bold text-peach-deep">
                      ✓
                    </span>
                    <h3 className="font-hand flex flex-wrap items-baseline gap-x-3 text-xl font-bold">
                      <span className="text-peach-deep">{i + 1}.</span>
                      {s.title}
                      <span className="font-script text-lg font-bold text-mint">{s.note}</span>
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
            <Polaroid />
          </div>
        </section>

        {/* ===== 功能：便利貼 ===== */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-8 px-5 pb-16 sm:px-8 lg:pb-24">
          <SectionTitle eyebrow="features" title="小小一本，該有的都有" center />
          <ul className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {NOTES.map((n) => (
              <li
                key={n.title}
                className={`relative rounded-sm p-6 pt-8 shadow-[3px_6px_14px_-6px_rgba(74,59,51,0.35)] transition duration-300 hover:rotate-0 hover:scale-[1.02] ${n.rotate}`}
                style={{ background: n.bg }}
              >
                <Tape color={n.tape} className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-3deg]" />
                <span className="text-3xl">{n.emoji}</span>
                <h3 className="font-hand mt-2 text-2xl font-bold">{n.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/75">{n.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* ===== 加入券 ===== */}
        <section className="mx-auto max-w-4xl px-5 pb-16 sm:px-8 lg:pb-24">
          <div className="ticket relative flex flex-col overflow-hidden rounded-2xl bg-[#ffe4d6] shadow-[0_14px_30px_-16px_rgba(242,120,79,0.7)] sm:flex-row">
            <Piggy coin className="pointer-events-none absolute right-[17.5rem] top-5 hidden size-20 rotate-12 md:block" />
            <div className="flex-1 px-8 py-10 text-center sm:text-left md:pr-32">
              <p className="font-script text-2xl font-bold text-peach-deep">admit one ★</p>
              <h2 className="font-hand mt-1 text-3xl font-bold text-balance sm:text-4xl">準備好一起存錢了嗎？</h2>
              <p className="mt-3 text-ink-soft">向帳本成員拿驗證碼，馬上加入共同帳本。已經有帳號就直接登入吧！</p>
            </div>
            <div className="flex flex-col items-center justify-center gap-3 border-t-2 border-dashed border-peach/50 px-8 py-8 sm:w-64 sm:border-l-2 sm:border-t-0">
              <Link
                href="/signup"
                className="font-hand w-full rounded-full bg-ink px-6 py-3 text-center text-lg font-bold text-white shadow-[3px_4px_0_#e8b9a2] transition hover:-translate-y-0.5 active:translate-y-0"
              >
                🔑 用驗證碼加入
              </Link>
              <a href="#login" className="font-hand text-base font-bold text-peach-deep underline decoration-wavy underline-offset-4">
                我已經有帳號
              </a>
            </div>
          </div>
        </section>
      </main>

      <NotebookFooter />
    </div>
  );
}

/** 已登入的人回到首頁時，登入卡片換成「進入帳本」 */
export function WelcomeBack({ name }: { name: string }) {
  return (
    <div className="w-full text-center">
      <Piggy coin className="mx-auto size-20" />
      <h2 className="mt-3 text-2xl font-extrabold">嗨，{name}！</h2>
      <p className="mt-1 text-sm text-ink-soft">你已經登入囉，小豬在帳本裡等你 ✨</p>
      <Link
        href="/"
        className="mt-6 flex h-14 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#ffb08f] to-peach-deep text-lg font-extrabold text-white shadow-[0_10px_20px_-8px_rgba(242,120,79,0.8)] transition active:scale-[0.98]"
      >
        📒 進入帳本
      </Link>
    </div>
  );
}

function SectionTitle({ eyebrow, title, center = false }: { eyebrow: string; title: string; center?: boolean }) {
  return (
    <div className={center ? "text-center" : ""}>
      <p className="font-script text-2xl font-bold text-peach-deep">{eyebrow}</p>
      <h2 className="font-hand mt-1 text-3xl font-bold sm:text-4xl">{title}</h2>
    </div>
  );
}

/** 剪裁虛線 */
function CutLine() {
  return (
    <div aria-hidden className="mx-auto flex max-w-6xl items-center gap-2 px-5 text-ink-soft/60 sm:px-8">
      <span className="text-xl">✂</span>
      <span className="h-0 flex-1 border-t-2 border-dashed border-ink-soft/30" />
    </div>
  );
}

/** 拍立得：示意用的 App 畫面（靜態假資料） */
function Polaroid() {
  const demo = [
    { cat: "餐飲" as const, title: "午餐拉麵", amount: "-$180", who: { _id: "me", name: "我" }, me: true },
    { cat: "交通" as const, title: "搭計程車", amount: "-$250", who: { _id: "me", name: "我" }, me: true },
    { cat: "購物" as const, title: "衛生紙", amount: "-$199", who: { _id: "b", name: "小美" }, me: false },
  ];
  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      {/* 周圍的貼紙 */}
      <span aria-hidden className="sticker absolute -left-5 top-10 z-20 grid size-14 -rotate-12 place-items-center rounded-full bg-[#d9ebff] text-2xl">
        🤖
      </span>
      <span aria-hidden className="sticker absolute -bottom-5 -right-5 z-20 grid size-[4.5rem] rotate-12 place-items-center rounded-full bg-[#fff0f3]">
        <Piggy coin className="size-14" />
      </span>
      <span aria-hidden className="font-script absolute -right-2 -top-8 z-20 rotate-6 text-2xl font-bold text-peach-deep">
        so easy!
      </span>

      <div className="relative rotate-2 bg-white p-3.5 pb-4 shadow-[0_20px_40px_-18px_rgba(74,59,51,0.5)] transition duration-300 hover:rotate-0">
        <Tape color={TAPES.yellow} className="absolute -top-3 left-1/2 z-10 h-7 w-28 -translate-x-1/2 rotate-[4deg]" />
        {/* 照片區 */}
        <div className="bg-cream px-3.5 pb-4 pt-4">
          <p className="text-xs font-bold text-ink-soft">11月30日 週一</p>
          <div className="mt-2.5 flex justify-end">
            <p className="max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-r from-[#ffb08f] to-peach-deep px-3.5 py-2 text-sm font-bold text-white">
              午餐拉麵 180，搭計程車 250
            </p>
          </div>
          <p className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-ink-soft">
            <Chick className="size-6" /> 幫你記好 2 筆了！
          </p>
          <ul className="mt-2 space-y-2">
            {demo.map((d) => (
              <li key={d.title} className="flex items-center gap-2.5 rounded-2xl bg-card p-2.5 shadow-sm">
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-xl text-lg"
                  style={{ background: CATEGORY_META[d.cat].bg }}
                >
                  {CATEGORY_META[d.cat].emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{d.title}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-soft">
                    <RecorderChip recorder={d.who} isMe={d.me} />
                    {d.cat}
                  </p>
                </div>
                <span className="text-sm font-extrabold">{d.amount}</span>
              </li>
            ))}
          </ul>
        </div>
        {/* 拍立得下方的手寫標題 */}
        <p className="font-hand mt-3 text-center text-xl font-bold">11/30 的帳 ✓</p>
      </div>
    </div>
  );
}
