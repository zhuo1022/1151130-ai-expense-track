"use client";

import Link from "next/link";
import { useState } from "react";
import { postJSON } from "@/lib/api";

type Mode = "login" | "signup";

const COPY: Record<Mode, { title: string; subtitle: string; submit: string; switchText: string; switchLink: string; href: string }> = {
  login: {
    title: "歡迎回來！",
    subtitle: "登入後繼續和小豬一起記帳",
    submit: "登入",
    switchText: "還沒有帳號？",
    switchLink: "註冊一個",
    href: "/signup",
  },
  signup: {
    title: "建立帳號",
    subtitle: "填好資料，就能和大家一起記帳囉 ✨",
    submit: "註冊",
    switchText: "已經有帳號了？",
    switchLink: "登入",
    href: "/login",
  },
};

/** 登入／註冊表單（外框由嵌入的頁面決定，通常是手帳風的 NotebookCard） */
export default function AuthForm({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      await postJSON(`/api/auth/${mode}`, mode === "signup" ? { code, email, password, name: name || undefined } : { email, password });
      // 整頁重新載入，讓伺服器帶著新的 cookie 重新渲染
      window.location.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生錯誤");
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <div>
        <h2 className="text-2xl font-extrabold">{copy.title}</h2>
        <p className="mt-1 text-sm text-ink-soft">{copy.subtitle}</p>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-3">
        {mode === "signup" && (
          <Field label="驗證碼" hint="向帳本成員索取">
            <span aria-hidden className="text-lg">🔑</span>
            <input
              required
              autoComplete="off"
              autoCapitalize="none"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="輸入驗證碼才能加入帳本"
              className="w-full bg-transparent outline-none placeholder:text-ink-soft/60"
            />
          </Field>
        )}

        <Field label="Email">
          <input
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-transparent outline-none placeholder:text-ink-soft/60"
          />
        </Field>

        <Field label="密碼" hint={mode === "signup" ? "至少 8 個字元" : undefined}>
          <input
            type={showPassword ? "text" : "password"}
            required
            minLength={mode === "signup" ? 8 : undefined}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-transparent outline-none placeholder:text-ink-soft/60"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "隱藏密碼" : "顯示密碼"}
            className="shrink-0 text-lg"
          >
            {showPassword ? "🙈" : "👀"}
          </button>
        </Field>

        {mode === "signup" && (
          <Field label="暱稱" hint="選填，沒填就用 Email 前面那段">
            <input
              autoComplete="nickname"
              maxLength={30}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="想讓小豬怎麼叫你？"
              className="w-full bg-transparent outline-none placeholder:text-ink-soft/60"
            />
          </Field>
        )}

        {error && <p className="rounded-2xl bg-[#ffe3e3] px-4 py-2.5 text-sm text-rose">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="!mt-6 flex h-14 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#ffb08f] to-peach-deep text-lg font-extrabold text-white shadow-[0_10px_20px_-8px_rgba(242,120,79,0.8)] transition active:scale-[0.98] disabled:opacity-60"
        >
          {loading ? "請稍候…" : copy.submit}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-soft">
        {copy.switchText}
        <Link href={copy.href} className="ml-1 font-extrabold text-peach-deep">
          {copy.switchLink}
        </Link>
      </p>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 flex items-baseline justify-between px-1">
        <span className="text-sm font-extrabold">{label}</span>
        {hint && <span className="text-xs text-ink-soft">{hint}</span>}
      </span>
      <span className="flex items-center gap-2 rounded-2xl border-2 border-line bg-card px-4 py-3 transition focus-within:border-peach">
        {children}
      </span>
    </label>
  );
}
