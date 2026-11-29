import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import type { Role } from "@/models/User";

export const SESSION_COOKIE = "session";
const MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 保持登入 30 天

export type SessionPayload = { userId: string; role: Role };

function getKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("缺少環境變數 SESSION_SECRET");
  return new TextEncoder().encode(secret);
}

export async function encryptSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getKey());
}

export async function decryptSession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey(), { algorithms: ["HS256"] });
    if (typeof payload.userId !== "string") return null;
    return { userId: payload.userId, role: payload.role === "admin" ? "admin" : "user" };
  } catch {
    return null;
  }
}

export async function createSession(payload: SessionPayload) {
  const token = await encryptSession(payload);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    // 本機用區網 IP（http）在手機上測試時，secure cookie 會被擋，所以只在正式環境開啟
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getSession() {
  return decryptSession((await cookies()).get(SESSION_COOKIE)?.value);
}
