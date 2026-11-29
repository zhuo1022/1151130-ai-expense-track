import { getCurrentUser, unauthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { analyzeText } from "@/lib/openai";
import { Record, RECORDER } from "@/models/Record";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  let text: unknown;
  try {
    ({ text } = await request.json());
  } catch {
    return Response.json({ error: "請傳入 JSON 格式的資料" }, { status: 400 });
  }

  if (typeof text !== "string" || !text.trim()) {
    return Response.json({ error: "text 不可為空" }, { status: 400 });
  }
  if (text.length > 2000) {
    return Response.json({ error: "text 最多 2000 字" }, { status: 400 });
  }

  try {
    const analysis = await analyzeText(text.trim());

    await connectDB();
    const saved = await Record.insertMany(
      analysis.records.map((r) => ({
        ...r,
        user: user.id,
        rawText: text,
        date: toDate(r.date),
      })),
    );

    await Record.populate(saved, RECORDER);
    return Response.json({ analysis, records: saved });
  } catch (err) {
    console.error("[api/analyze]", err);
    const message = err instanceof Error ? err.message : "未知錯誤";
    return Response.json({ error: `分析失敗：${message}` }, { status: 500 });
  }
}

// AI 回傳 YYYY-MM-DD，以台灣時區解析；格式不對就用現在時間
function toDate(value: string) {
  const d = new Date(`${value}T00:00:00+08:00`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}
