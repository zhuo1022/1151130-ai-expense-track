import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const ROLES = ["user", "admin"] as const;
export type Role = (typeof ROLES)[number];

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false }, // scrypt 雜湊，預設查詢不帶出
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: ROLES, default: "user" },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema>;

// 同 Record：重新載入時改用新的 schema
if (mongoose.models.User) mongoose.deleteModel("User");
export const User: Model<UserDoc> = mongoose.model<UserDoc>("User", UserSchema);
