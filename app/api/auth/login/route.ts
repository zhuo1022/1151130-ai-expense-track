import { z } from "zod";
import { toPublicUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { fakeVerify, verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";
import { User } from "@/models/User";

const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1),
  password: z.string().min(1).max(128),
});

// POST /api/auth/login
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "請傳入 JSON 格式的資料" }, { status: 400 });
  }
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "請輸入 Email 和密碼" }, { status: 400 });
  }
  const { email, password } = parsed.data;

  try {
    await connectDB();
    const user = await User.findOne({ email }).select("+password");
    const ok = user ? await verifyPassword(password, user.password) : await fakeVerify();
    if (!user || !ok) {
      // 不透露是 email 不存在還是密碼錯
      return Response.json({ error: "Email 或密碼錯誤" }, { status: 401 });
    }
    await createSession({ userId: String(user._id), role: user.role ?? "user" });
    return Response.json({ user: toPublicUser(user) });
  } catch (err) {
    console.error("[api/auth/login]", err);
    return Response.json({ error: "登入失敗，請稍後再試" }, { status: 500 });
  }
}
