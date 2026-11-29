import "server-only";
import { isValidObjectId } from "mongoose";
import { cache } from "react";
import { connectDB } from "@/lib/mongodb";
import { getSession } from "@/lib/session";
import { User, type Role } from "@/models/User";

/** 可安全傳給前端的使用者資料（不含密碼） */
export type PublicUser = { id: string; email: string; name: string; role: Role };

/** 從 cookie 取得目前登入的使用者；會再到資料庫確認帳號還存在 */
export const getCurrentUser = cache(async (): Promise<PublicUser | null> => {
  const session = await getSession();
  if (!session || !isValidObjectId(session.userId)) return null;

  await connectDB();
  const user = await User.findById(session.userId).lean();
  if (!user) return null;
  return toPublicUser(user);
});

export function toPublicUser(user: { _id: unknown; email: string; name: string; role?: string | null }): PublicUser {
  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role === "admin" ? "admin" : "user",
  };
}

export function unauthorized() {
  return Response.json({ error: "請先登入" }, { status: 401 });
}
