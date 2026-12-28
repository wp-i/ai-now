import type { Metadata } from "next";
import { sharePreview } from "../../lib/share-preview";
import { SiteHeader } from "../Showcase";
import { readOutputTopics } from "../../lib/output-catalog";
import { readUpdates, filterUpdates } from "../../lib/model-updates";
import UpdateList from "./UpdateList";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "模型动态 · AI Now",
  ...sharePreview("updates", 640, "模型动态的演示与作品筛选结果，左右对照 Duo 海边对话第 17 秒和 3 小时后的画面"),
  description: "查近 7 天的模型更新和官方出处。筛选带演示或作品的动态，在说明旁看关键镜头、听语音对话、打开互动网页。",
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
