import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import { CATEGORIES } from "@/lib/categories";
import { todayKey } from "@/lib/date";

// AI 回傳的結構：一段文字可能包含多筆收支
export const AnalysisSchema = z.object({
  records: z.array(
    z.object({
      type: z.enum(["expense", "income"]).describe("支出 expense 或收入 income"),
      amount: z.number().describe("金額，正數"),
      currency: z.string().describe("ISO 4217 幣別，未提及時用 TWD"),
      category: z.enum(CATEGORIES),
      description: z.string().describe("簡短描述，例如：午餐拉麵"),
      date: z.string().describe("YYYY-MM-DD；未提及時用今天日期"),
    }),
  ),
});

export type Analysis = z.infer<typeof AnalysisSchema>;

const MODEL = process.env.OPENAI_MODEL || "gpt-5-mini";

let client: OpenAI | null = null;
function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("缺少環境變數 OPENAI_API_KEY");
  }
  client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

export async function analyzeText(text: string): Promise<Analysis> {
  const today = todayKey();

  const response = await getClient().responses.parse({
    model: MODEL,
    input: [
      {
        role: "system",
        content:
          `你是記帳助理。從使用者的文字中找出所有收入與支出，每一筆拆成一筆紀錄。` +
          `今天是 ${today}（台灣時間），「昨天」「上週五」等相對日期請換算成實際日期。` +
          `如果文字裡沒有任何收支，回傳空的 records。`,
      },
      { role: "user", content: text },
    ],
    text: { format: zodTextFormat(AnalysisSchema, "expense_analysis") },
  });

  if (!response.output_parsed) {
    throw new Error("AI 沒有回傳可解析的結果");
  }
  return response.output_parsed;
}
