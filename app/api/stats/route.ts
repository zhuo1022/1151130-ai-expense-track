import { getCurrentUser, unauthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import type { YearStats } from "@/lib/format";
import { Record } from "@/models/Record";

const TZ = "Asia/Taipei";

type Aggregated = {
  months: { _id: { month: number; type: "expense" | "income" }; total: number }[];
  categories: { _id: string; amount: number; count: number }[];
  count: { n: number }[];
  foreign: { n: number }[];
};

// GET /api/stats?year=YYYY → 年度統計（只計算台幣）
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const year = new URL(request.url).searchParams.get("year") ?? "";
  if (!/^\d{4}$/.test(year)) {
    return Response.json({ error: "year 格式須為 YYYY" }, { status: 400 });
  }

  try {
    await connectDB();
    const start = new Date(`${year}-01-01T00:00:00+08:00`);
    const end = new Date(`${Number(year) + 1}-01-01T00:00:00+08:00`);

    const [agg] = await Record.aggregate<Aggregated>([
      // 共同帳本：統計所有人的紀錄
      { $match: { date: { $gte: start, $lt: end } } },
      {
        $facet: {
          months: [
            { $match: { currency: "TWD" } },
            {
              $group: {
                _id: { month: { $month: { date: "$date", timezone: TZ } }, type: "$type" },
                total: { $sum: "$amount" },
              },
            },
          ],
          categories: [
            { $match: { currency: "TWD", type: "expense" } },
            { $group: { _id: "$category", amount: { $sum: "$amount" }, count: { $sum: 1 } } },
            { $sort: { amount: -1 } },
          ],
          count: [{ $count: "n" }],
          foreign: [{ $match: { currency: { $ne: "TWD" } } }, { $limit: 1 }, { $count: "n" }],
        },
      },
    ]);

    const months = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, expense: 0, income: 0 }));
    for (const m of agg.months) months[m._id.month - 1][m._id.type] = m.total;

    const stats: YearStats = {
      year: Number(year),
      months,
      categories: agg.categories.map((c) => ({ category: c._id, amount: c.amount, count: c.count })),
      expense: months.reduce((s, m) => s + m.expense, 0),
      income: months.reduce((s, m) => s + m.income, 0),
      count: agg.count[0]?.n ?? 0,
      hasForeign: (agg.foreign[0]?.n ?? 0) > 0,
    };
    return Response.json(stats);
  } catch (err) {
    console.error("[api/stats]", err);
    return Response.json({ error: "讀取統計失敗" }, { status: 500 });
  }
}
