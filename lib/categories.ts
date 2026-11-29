// 前後端共用的分類設定（不可 import 任何 server-only 模組）
export const CATEGORIES = [
  "餐飲",
  "交通",
  "購物",
  "娛樂",
  "居家",
  "醫療",
  "教育",
  "薪資",
  "投資",
  "其他",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_META: Record<Category, { emoji: string; bg: string }> = {
  餐飲: { emoji: "🍙", bg: "#FFE4D6" },
  交通: { emoji: "🚌", bg: "#DDEBFF" },
  購物: { emoji: "🛍️", bg: "#FFE0EC" },
  娛樂: { emoji: "🎮", bg: "#EDE4FF" },
  居家: { emoji: "🏠", bg: "#FFF1C9" },
  醫療: { emoji: "💊", bg: "#DDF5EC" },
  教育: { emoji: "📚", bg: "#E3F0FF" },
  薪資: { emoji: "💰", bg: "#E1F7D9" },
  投資: { emoji: "📈", bg: "#D9F4F4" },
  其他: { emoji: "🐾", bg: "#F1ECE6" },
};

export function categoryMeta(category: string) {
  return CATEGORY_META[category as Category] ?? CATEGORY_META["其他"];
}
