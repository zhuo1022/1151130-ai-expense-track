import { NextResponse, type NextRequest } from "next/server";
import { decryptSession, SESSION_COOKIE } from "@/lib/session";

// /login 是首頁（Landing），登入後也能回來看；/signup 只給還沒登入的人
const PUBLIC_PAGES = ["/login", "/signup"];
const GUEST_ONLY_PAGES = ["/signup"];

// 只做「樂觀檢查」（看 cookie 簽章，不查資料庫）；真正的權限檢查在頁面與 API 裡
export default async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const session = await decryptSession(req.cookies.get(SESSION_COOKIE)?.value);

  if (!session && !PUBLIC_PAGES.includes(path)) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }
  if (session && GUEST_ONLY_PAGES.includes(path)) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  // API 自己會回 401；靜態檔案不需要檢查
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\.[\w]+$).*)"],
};
