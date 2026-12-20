import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Now · 作品精选与模型动态",
  description: "查看 AI 模型更新和实际演示，试玩游戏、漫游互动网页、切换编曲试听，放大生成原图，逐帧对照视频。每件作品都附原作和制作说明。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
