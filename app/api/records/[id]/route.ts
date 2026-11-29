import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { CATEGORIES } from "@/lib/categories";
import { getCurrentUser, unauthorized, type PublicUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Record, RECORDER } from "@/models/Record";

// 可編輯的欄位（全部選填，只更新有傳的）
const UpdateSchema = z
  .object({
    type: z.enum(["expense", "income"]),
    amount: z.number().positive().max(1e12),
    currency: z.string().regex(/^[A-Z]{3}$/),
    category: z.enum(CATEGORIES),
    description: z.string().trim().max(100),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .partial()
  .strict();

// PATCH /api/records/:id → 編輯紀錄（本人或 admin）
export async function PATCH(request: Request, ctx: RouteContext<"/api/records/[id]">) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const { id } = await ctx.params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "找不到這筆紀錄" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "請傳入 JSON 格式的資料" }, { status: 400 });
  }
  const parsed = UpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "資料格式不正確" }, { status: 400 });
  }

  const { date, ...rest } = parsed.data;
  const update: { [key: string]: unknown } = { ...rest };
  if (date) {
    const d = new Date(`${date}T00:00:00+08:00`);
    if (Number.isNaN(d.getTime())) {
      return Response.json({ error: "日期不正確" }, { status: 400 });
    }
    update.date = d;
  }

  try {
    await connectDB();
    const denied = await checkCanModify(id, user);
    if (denied) return denied;
    const record = await Record.findByIdAndUpdate(id, update, {
      returnDocument: "after",
      runValidators: true,
    })
      .populate(RECORDER)
      .lean();
    if (!record) {
      return Response.json({ error: "找不到這筆紀錄" }, { status: 404 });
    }
    return Response.json({ record });
  } catch (err) {
    console.error("[api/records PATCH]", err);
    return Response.json({ error: "更新失敗" }, { status: 500 });
  }
}

// DELETE /api/records/:id → 刪除紀錄（本人或 admin）
export async function DELETE(_request: Request, ctx: RouteContext<"/api/records/[id]">) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const { id } = await ctx.params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "找不到這筆紀錄" }, { status: 404 });
  }

  try {
    await connectDB();
    const denied = await checkCanModify(id, user);
    if (denied) return denied;
    const record = await Record.findByIdAndDelete(id).lean();
    if (!record) {
      return Response.json({ error: "找不到這筆紀錄" }, { status: 404 });
    }
    return Response.json({ record });
  } catch (err) {
    console.error("[api/records DELETE]", err);
    return Response.json({ error: "刪除失敗" }, { status: 500 });
  }
}

/** 共同帳本大家都看得到，但只有記帳本人或 admin 可以修改、刪除 */
async function checkCanModify(id: string, user: PublicUser) {
  const existing = await Record.findById(id).select("user").lean();
  if (!existing) {
    return Response.json({ error: "找不到這筆紀錄" }, { status: 404 });
  }
  if (user.role !== "admin" && String(existing.user) !== user.id) {
    return Response.json({ error: "只有記這筆帳的人可以修改喔" }, { status: 403 });
  }
  return null;
}
