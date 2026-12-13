import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Now · 作品精选",
  description: "试玩 AI 游戏，操作互动网页，切换编曲试听，放大原图并对照视频修复。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
