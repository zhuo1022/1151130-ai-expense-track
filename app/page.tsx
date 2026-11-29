import { redirect } from "next/navigation";
import { Suspense } from "react";
import ExpenseApp from "@/components/ExpenseApp";
import Splash from "@/components/Splash";
import { getCurrentUser } from "@/lib/auth";

export default function Home() {
  // 讀取 cookie 屬於請求當下的資料，要放在 Suspense 裡
  return (
    <Suspense fallback={<Splash />}>
      <AuthedApp />
    </Suspense>
  );
}

async function AuthedApp() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <ExpenseApp user={user} />;
}
