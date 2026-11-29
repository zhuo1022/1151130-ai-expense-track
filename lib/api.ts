/** 前端呼叫自家 API：失敗時丟出錯誤訊息；登入失效（401）時導回登入頁 */
export async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (res.status === 401 && !url.startsWith("/api/auth/")) {
    window.location.replace("/login");
    throw new Error("登入已失效，請重新登入");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "發生錯誤");
  return data as T;
}

export function postJSON<T>(url: string, body: unknown, method = "POST") {
  return apiFetch<T>(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
