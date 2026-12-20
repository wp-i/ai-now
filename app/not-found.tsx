import { SiteHeader } from "./Showcase";
import { readOutputTopics } from "../lib/output-catalog";

export default async function NotFound() {
  const topics = await readOutputTopics();
  return <>
    <SiteHeader topics={topics} active="missing" />
    <main className="shell topic-showcase" id="main" tabIndex={-1}>
      <header className="topic-intro">
        <div>
          <h1 className="page-title">找不到这个页面</h1>
          <p>链接可能已经变更。可以从首页继续浏览，或按用途查找模型动态。</p>
        </div>
      </header>
      <nav className="chapter-links" aria-label="继续浏览">
        <a href="/">返回首页</a>
        <a href="/updates">浏览模型动态</a>
      </nav>
    </main>
  </>;
}
