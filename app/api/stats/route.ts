import type { Types } from "mongoose";
import { getCurrentUser, unauthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { recorderKey, type PersonYear, type Recorder, type YearData } from "@/lib/format";
import { Record } from "@/models/Record";
import { User } from "@/models/User";

const TZ = "Asia/Taipei";

type Aggregated = {
  months: { _id: { user: Types.ObjectId; month: number; type: "expense" | "income" }; total: number }[];
  categories: { _id: { user: Types.ObjectId; category: string }; amount: number; count: number }[];
  counts: { _id: Types.ObjectId; n: number; foreign: number }[];
};

// GET /api/stats?year=YYYY → 年度統計，依記帳人分開（金額只計算台幣）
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
      // 共同帳本：統計所有人的紀錄，再依記帳人分組
      { $match: { date: { $gte: start, $lt: end } } },
      {
        $facet: {
          months: [
            { $match: { currency: "TWD" } },
            {
              $group: {
                _id: { user: "$user", month: { $month: { date: "$date", timezone: TZ } }, type: "$type" },
                total: { $sum: "$amount" },
              },
            },
          ],
          categories: [
            { $match: { currency: "TWD", type: "expense" } },
            {
              $group: {
                _id: { user: "$user", category: "$category" },
                amount: { $sum: "$amount" },
                count: { $sum: 1 },
              },
            },
          ],
          counts: [
            {
              $group: {
                _id: "$user",
                n: { $sum: 1 },
                foreign: { $sum: { $cond: [{ $ne: ["$currency", "TWD"] }, 1, 0] } },
              },
            },
          ],
        },
      },
    ]);

    // 只帶名字，不帶 email 等個資；帳號已刪除的人歸到「未知」
    const users = await User.find({ _id: { $in: agg.counts.map((c) => c._id) } })
      .select("name")
      .lean();
    const recorders = new Map<string, Recorder>(users.map((u) => [String(u._id), { _id: String(u._id), name: u.name }]));

    const people = new Map<string, PersonYear>();
    const personFor = (id: Types.ObjectId) => {
      const recorder = recorders.get(String(id)) ?? null;
      const key = recorderKey(recorder);
      let p = people.get(key);
      if (!p) {
        p = {
          user: recorder,
          months: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, expense: 0, income: 0 })),
          categories: [],
          expense: 0,
          income: 0,
          count: 0,
          hasForeign: false,
        };
        people.set(key, p);
      }
      return p;
    };

    for (const c of agg.counts) {
      const p = personFor(c._id);
      p.count += c.n;
      p.hasForeign ||= c.foreign > 0;
    }
    for (const m of agg.months) {
      const p = personFor(m._id.user);
      p.months[m._id.month - 1][m._id.type] += m.total;
      p[m._id.type] += m.total;
    }
    for (const c of agg.categories) {
      const p = personFor(c._id.user);
      const existing = p.categories.find((x) => x.category === c._id.category);
      if (existing) {
        existing.amount += c.amount;
        existing.count += c.count;
      } else {
        p.categories.push({ category: c._id.category, amount: c.amount, count: c.count });
      }
    }
    for (const p of people.values()) p.categories.sort((a, b) => b.amount - a.amount);

    const data: YearData = { year: Number(year), people: [...people.values()] };
    return Response.json(data);
  } catch (err) {
    console.error("[api/stats]", err);
    return Response.json({ error: "讀取統計失敗" }, { status: 500 });
  }
}
