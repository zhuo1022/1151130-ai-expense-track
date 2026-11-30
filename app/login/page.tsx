import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
import Landing, { WelcomeBack } from "@/components/Landing";
import { getCurrentUser } from "@/lib/auth";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `${BRAND.name}｜${BRAND.slogan}`,
  description: BRAND.description,
};

export default function LoginPage() {
  // 頁面本身是靜態的；只有「登入卡片」和「導覽列按鈕」依登入狀態切換
  return (
    <Landing
      navAction={
        <Suspense fallback={<JoinLink />}>
          <NavAction />
        </Suspense>
      }
      loginCard={
        <Suspense fallback={<AuthForm mode="login" />}>
          <LoginCard />
        </Suspense>
      }
    />
  );
}

async function LoginCard() {
  const user = await getCurrentUser();
  return user ? <WelcomeBack name={user.name} /> : <AuthForm mode="login" />;
}

async function NavAction() {
  const user = await getCurrentUser();
  return user ? <NavButton href="/">進入帳本 →</NavButton> : <JoinLink />;
}

function JoinLink() {
  return <NavButton href="/signup">加入帳本 →</NavButton>;
}

function NavButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="font-hand relative rotate-2 rounded-md bg-[#fff3b0] px-4 py-2 text-base font-bold shadow-[2px_3px_0_#e8d3b0] transition hover:rotate-0 active:scale-95"
    >
      {children}
    </Link>
  );
}
