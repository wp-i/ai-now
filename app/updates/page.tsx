import type { Metadata } from "next";
import { SiteHeader } from "../Showcase";
import { readOutputTopics } from "../../lib/output-catalog";
import { readUpdates, filterUpdates } from "../../lib/model-updates";
import UpdateList from "./UpdateList";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "模型动态 · AI Now",
  description: "按日期查看 AI 模型和工具的变化、开放范围和官方出处，直接播放语音与编程演示，查看相关作品。",
};

type UpdatesPageProps = { searchParams: Promise<{ category?: string | string[], q?: string | string[] }> };

export default async function Updates({ searchParams }: UpdatesPageProps) {
  const topics = await readOutputTopics();
  const results = filterUpdates(readUpdates(topics), await searchParams);
  return <>
    <SiteHeader topics={topics} active="updates" />
    <UpdateList {...results} />
  </>;
}
