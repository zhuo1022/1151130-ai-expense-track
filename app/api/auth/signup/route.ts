import { z } from "zod";
import { toPublicUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { hashPassword } from "@/lib/password";
import { createSession } from "@/lib/session";
import { User } from "@/models/User";

// 註冊驗證碼：先寫死，之後可改成環境變數或邀請碼表
const SIGNUP_CODE = "money";

const SignupSchema = z.object({
  code: z.string({ error: "請輸入驗證碼" }).trim(),
  email: z.string().trim().toLowerCase().pipe(z.email({ error: "Email 格式不正確" })),
  password: z.string().min(8, { error: "密碼至少 8 個字元" }).max(128, { error: "密碼最多 128 個字元" }),
  name: z.string().trim().max(30, { error: "名字最多 30 個字" }).optional(),
});

// POST /api/auth/signup → 註冊並直接登入
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "請傳入 JSON 格式的資料" }, { status: 400 });
  }
  const parsed = SignupSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "資料格式不正確" }, { status: 400 });
  }
  const { email, password, code } = parsed.data;
  if (code !== SIGNUP_CODE) {
    return Response.json({ error: "驗證碼錯誤" }, { status: 403 });
  }
  // 沒填名字就用 email @ 前面那段
  const name = parsed.data.name || email.split("@")[0];

  try {
    await connectDB();
    if (await User.exists({ email })) {
      return Response.json({ error: "這個 Email 已經註冊過了" }, { status: 409 });
    }
    const user = await User.create({ email, name, password: await hashPassword(password) });
    await createSession({ userId: String(user._id), role: user.role ?? "user" });
    return Response.json({ user: toPublicUser(user) }, { status: 201 });
  } catch (err) {
    // 兩個請求同時註冊同一個 email 時，由 unique index 擋下
    if ((err as { code?: number }).code === 11000) {
      return Response.json({ error: "這個 Email 已經註冊過了" }, { status: 409 });
    }
    console.error("[api/auth/signup]", err);
    return Response.json({ error: "註冊失敗，請稍後再試" }, { status: 500 });
  }
}
