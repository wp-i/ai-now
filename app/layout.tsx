import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Now · 影像精选",
  description: "放大 AI 街拍和自然风光，拖动对照实拍素材与 AI 编辑、修复后的画面。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
