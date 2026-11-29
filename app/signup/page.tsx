import type { Metadata } from "next";
import SignupPage from "@/components/SignupPage";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: `註冊｜${BRAND.name}` };

export default function Page() {
  return <SignupPage />;
}
