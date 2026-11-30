# 🐷 豬豬帳本 Piggy Book

> 說一句話，帳就記好了。

多人共用的 AI 記帳本。輸入「午餐拉麵 180，搭計程車 250」，AI 會自動拆成多筆、判斷金額、分類與日期；家人、室友共用同一本帳，每筆都標示是誰記的。

## 功能

- **一句話記帳**：OpenAI 解析自然語言，一次拆出多筆收支，「昨天」等相對日期自動換算（台灣時區）
- **多人共同帳本**：所有成員看得到全部紀錄並標示記帳人；只有記帳本人或 admin 能編輯、刪除
- **註冊驗證碼**：輸入正確驗證碼才能註冊加入帳本
- **登入保持**：JWT 存在 httpOnly cookie，保持登入 30 天；登入後也能從帳號選單回到首頁
- **明細**：日期列左右滑動看每一天，點紀錄即可編輯或刪除
- **統計**：月統計（各項花費排行）、年統計（每月支出長條圖、年度分類排行）；可依記帳人分開統計，並列出每個人的花費總計
- **手帳風介面**：手機優先，方格紙、紙膠帶、貼紙風格，Q 版小豬與小雞吉祥物

## 技術

- [Next.js 16](https://nextjs.org)（App Router、Route Handlers、Proxy）
- Tailwind CSS 4
- MongoDB + Mongoose
- OpenAI API（Structured Outputs + Zod）
- jose（JWT session）、Node.js scrypt（密碼雜湊）

## 開始使用

1. 安裝套件

   ```bash
   npm install
   ```

2. 在專案根目錄建立 `.env.local`

   ```bash
   OPENAI_API_KEY=你的 OpenAI API key
   MONGODB_URI=你的 MongoDB 連線字串
   SESSION_SECRET=一段隨機字串（可用 openssl rand -base64 32 產生）
   # 選填：OPENAI_MODEL=gpt-5-mini
   ```

3. 啟動開發伺服器，打開 [http://localhost:3000](http://localhost:3000)

   ```bash
   npm run dev
   ```

註冊驗證碼目前寫在 `app/api/auth/signup/route.ts` 的 `SIGNUP_CODE`。

## 專案結構

```
app/
  api/
    analyze/        POST 文字 → AI 分析 → 存檔
    auth/           signup / login / logout / me
    records/        GET 某月紀錄；[id] PATCH 編輯、DELETE 刪除
    stats/          GET 年度統計（依記帳人分開）
  login/            Landing page（含登入）
  signup/           註冊頁
  page.tsx          記帳 App（需登入）
components/         介面元件（ExpenseApp、DayView、StatsView、Piggy、Chick…）
lib/                資料庫、OpenAI、session、日期與格式工具
models/             Mongoose models（User、Record）
proxy.ts            未登入導向 /login
```
