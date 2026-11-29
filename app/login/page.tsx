import type { Metadata } from "next";
import Landing from "@/components/Landing";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `${BRAND.name}｜${BRAND.slogan}`,
  description: BRAND.description,
};

export default function LoginPage() {
  return <Landing />;
}
