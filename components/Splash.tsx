import Piggy from "./Piggy";

export default function Splash() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center paper-grid sm:my-6 sm:min-h-[calc(100dvh-3rem)] sm:rounded-[40px]">
      <Piggy coin className="size-24 animate-bounce" />
      <p className="font-hand mt-3 text-base font-bold text-ink-soft">載入中…</p>
    </div>
  );
}
