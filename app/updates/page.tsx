import type { Metadata } from "next";
import { sharePreview } from "../../lib/share-preview";
import { SiteHeader } from "../Showcase";
import { readOutputTopics } from "../../lib/output-catalog";
import { readUpdates, filterUpdates } from "../../lib/model-updates";
import UpdateList from "./UpdateList";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "模型动态 · AI Now",
  ...sharePreview("updates", 640, "模型动态的 MAGI-2.5 红蝶广告样片封面与参考素材数量"),
  description: "查近 7 天的模型更新与出处。切换 MAGI-2.5 三部样片封面，看可灵 4.5 动画和同人长片制作记录，实测千问图像透明效果，查 Skydive 桌面操作计时。",
};

type UpdatesPageProps = {
  searchParams: Promise<Partial<Record<"category" | "q" | "range" | "media", string | string[]>>>;
};

export default async function Updates({ searchParams }: UpdatesPageProps) {
  const topics = await readOutputTopics();
  const now = new Date();
  const results = filterUpdates(readUpdates(topics, now), await searchParams, now);
  return <>
    <SiteHeader topics={topics} active="updates" />
    <UpdateList {...results} />
  </>;
}
