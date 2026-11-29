import Link from "next/link";
import { BRAND } from "@/lib/brand";
import AuthForm from "./AuthForm";
import { BrandLogo, NotebookCard, NotebookFooter, notebookPageClass, Squiggle, Tape, TAPES } from "./notebook";
import Piggy from "./Piggy";

export default function SignupPage() {
  return (
    <div className={notebookPageClass}>
      <header className="relative z-10 mx-auto flex max-w-5xl items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8">
        <BrandLogo />
        <Link href="/login" className="font-hand rounded-full px-3 py-2 text-base font-bold text-ink-soft hover:text-ink">
          ← 回首頁
        </Link>
      </header>

      {/* 手機：介紹 → 表單 → 便利貼；桌機：左欄介紹＋便利貼，右欄表單 */}
      <main className="relative z-10 mx-auto grid max-w-5xl gap-10 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-x-16 lg:gap-y-8 lg:pt-14">
        {/* 吉祥物與說明 */}
        <section className="self-end text-center lg:col-start-1 lg:row-start-1 lg:text-left">
          <div className="relative mx-auto w-fit lg:mx-0">
            <span className="sticker grid size-28 -rotate-3 place-items-center rounded-full bg-[#fff0f3] sm:size-44">
              <Piggy coin className="size-22 sm:size-36" title={`${BRAND.name}吉祥物`} />
            </span>
            <span className="font-script absolute -right-10 top-2 rotate-12 text-2xl font-bold text-peach-deep">hi~!</span>
            <span aria-hidden className="absolute -left-3 bottom-3 text-2xl">✨</span>
          </div>

          <Tape color={TAPES.mint} className="font-script mt-5 inline-block -rotate-2 px-5 py-1 text-lg font-bold sm:mt-7">
            join us ♡
          </Tape>
          <h1 className="font-hand mt-4 text-4xl font-bold leading-tight sm:text-5xl">
            加入
            <span className="relative mx-1 inline-block">
              <span className="marker">{BRAND.name}</span>
              <Squiggle className="absolute -bottom-2.5 left-0 h-3.5 w-full text-peach" />
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-sm leading-relaxed text-ink-soft lg:mx-0">
            註冊後就能和家人、室友共用同一本帳。說一句話，小豬就幫你記好、分好類。
          </p>
        </section>

        {/* 註冊表單 */}
        <section className="mx-auto w-full max-w-md self-center lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <NotebookCard tape={TAPES.yellow} sticker="🎀">
            <AuthForm mode="signup" />
          </NotebookCard>
        </section>

        {/* 便利貼：驗證碼說明 */}
        <aside className="relative mx-auto w-full max-w-xs rotate-[-2deg] self-start rounded-sm bg-[#fff3b0] p-5 shadow-[3px_6px_14px_-6px_rgba(74,59,51,0.35)] lg:col-start-1 lg:row-start-2 lg:mx-0">
          <Tape color={TAPES.pink} className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-3" />
          <p className="font-hand text-lg font-bold">🔑 驗證碼哪裡拿？</p>
          <p className="mt-1 text-sm leading-relaxed text-ink/75">
            問問帳本裡的家人或室友！有驗證碼才能加入，確保只有自己人看得到帳。
          </p>
        </aside>
      </main>

      <NotebookFooter />
    </div>
  );
}
