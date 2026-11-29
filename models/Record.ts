import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { CATEGORIES } from "@/lib/categories";
import { User } from "@/models/User";

const RecordSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true }, // 記這筆帳的人
    rawText: { type: String, required: true }, // 使用者輸入的原始文字
    type: { type: String, enum: ["expense", "income"], required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "TWD" },
    category: { type: String, enum: CATEGORIES, required: true },
    description: { type: String, default: "" },
    date: { type: Date, required: true },
  },
  { timestamps: true },
);

RecordSchema.index({ user: 1, date: -1 });

export type RecordDoc = InferSchemaType<typeof RecordSchema>;

/** populate 記帳人時只帶出名字，不帶 email 等個資 */
export const RECORDER = { path: "user", select: "name", model: User };

// 模組重新載入（開發時 hot reload）會帶來新的 schema，要先移除舊的 model 再註冊，
// 否則會沿用舊 schema，新欄位會被默默丟掉
if (mongoose.models.Record) mongoose.deleteModel("Record");
export const Record: Model<RecordDoc> = mongoose.model<RecordDoc>("Record", RecordSchema);
