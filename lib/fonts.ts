import { Caveat, LXGW_WenKai_TC, Nunito } from "next/font/google";

// 內文：Nunito（數字圓潤好讀）＋系統中文字型
export const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["400", "600", "700", "800"] });

// 手帳風：中文手寫用霞鶩文楷（檔案大，不預載），英文塗鴉用 Caveat
export const wenkai = LXGW_WenKai_TC({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-wenkai", preload: false });
export const caveat = Caveat({ weight: ["600", "700"], subsets: ["latin"], variable: "--font-caveat" });

export const fontVariables = `${nunito.variable} ${wenkai.variable} ${caveat.variable}`;
