import { getCurrentUser, unauthorized } from "@/lib/auth";
import { isMonthKey, monthRange } from "@/lib/date";
import { connectDB } from "@/lib/mongodb";
import { Record, RECORDER } from "@/models/Record";

// GET /api/records?month=YYYY-MM → 共同帳本該月所有紀錄（新到舊），附上記帳人名字
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const month = new URL(request.url).searchParams.get("month") ?? "";
  if (!isMonthKey(month)) {
    return Response.json({ error: "month 格式須為 YYYY-MM" }, { status: 400 });
  }

  try {
    await connectDB();
    const { start, end } = monthRange(month);
    const records = await Record.find({ date: { $gte: start, $lt: end } })
      .sort({ date: -1, createdAt: -1 })
      .populate(RECORDER)
      .lean();
    return Response.json({ records });
  } catch (err) {
    console.error("[api/records]", err);
    return Response.json({ error: "讀取紀錄失敗" }, { status: 500 });
  }
}
