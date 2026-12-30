import type { Metadata } from "next";
import { sharePreview } from "../../lib/share-preview";
import { SiteHeader } from "../Showcase";
import { readOutputTopics } from "../../lib/output-catalog";
import { readUpdates, filterUpdates } from "../../lib/model-updates";
import UpdateList from "./UpdateList";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "模型动态 · AI Now",
  ...sharePreview("updates", 640, "模型动态中的 MAGI-2 巨花世界，可在样片封面和人物、花园参考拼图间切换"),
  description: "查近 7 天的模型更新与出处。逐帧看可灵 4.5 的多图参考视频，对照 ChatGPT Skydive 的五项 Mac 任务和 Windows 实测，试做一道读表题。",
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
