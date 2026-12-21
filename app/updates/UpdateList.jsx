import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, CalendarCheck, CirclePlay, Search, X } from "lucide-react";
import { categories, filterPath, shortDate, updatePath } from "../../lib/model-updates";
import { reviewedThrough } from "../../content/model-updates";
import { CopyLink } from "../WorkActions";
import CaseVideo from "../CaseVideo";
import PreviewImage from "../PreviewImage";
import "./updates.css";

const formatReview = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai", year: "numeric", month: "long", day: "numeric",
});

function SourceLink({ source }) {
  return <a href={source.url} target="_blank" rel="noopener noreferrer">
    {source.label}<ArrowUpRight size={15} />
  </a>;
}

function Update({ entry }) {
  const { date, title, headline, summary, access, provider, source, detail, category, id, examples, demo } = entry;
  return <article className="update-entry" id={id} aria-label={title}>
    <time dateTime={date}>{shortDate(date)}</time>
    <div>
      <div className="update-category">{provider}<span>{categories[category]}</span></div>
      <h2>{title}</h2>
      <h3>{headline}</h3>
      <p>{summary}</p>
      <p className="update-access">{access}</p>
      {(demo || examples.length > 0) && <div className="update-related">
        {demo && <a href={"#demo-" + id}><CirclePlay size={17} />看演示 · {demo.title}</a>}
        {examples.map(example => <a key={example.id} href={example.url}>{example.title}<ArrowRight size={15} /></a>)}
      </div>}
      <div className="work-actions">
        <SourceLink source={source} />
        {detail && <SourceLink source={detail} />}
        <CopyLink href={updatePath(id)} kind="动态" title={title} />
      </div>
    </div>
  </article>;
}

function Demos({ entries }) {
  const demos = entries.filter(entry => entry.demo || entry.examples[0]?.cover);
  if (!demos.length) return null;
  return <aside className="release-demos" aria-label="演示与作品">
    <h2><CirclePlay size={21} />演示与作品</h2>
    <div className="demo-list">
      {demos.map(({ id, title, demo, source, examples }) => {
        const work = examples[0];
        return <section key={id} id={"demo-" + id} className="release-demo">
          {demo ? <CaseVideo item={{ ...demo, source }} /> : <a className="example-link" href={work.url}>
            <PreviewImage src={work.cover} srcWidth={work.width} sizes="(max-width: 560px) 90vw, 460px" alt={work.title} />
            <span>查看作品<ArrowRight size={15} /></span>
          </a>}
          <div className="demo-caption">
            <h3>{demo?.title ?? work.title}</h3>
            <span>{demo?.kind ?? work.role}</span>
          </div>
          <a className="demo-return" href={"#" + id}>
            <ArrowLeft size={15} />{title}
          </a>
        </section>;
      })}
    </div>
  </aside>;
}

function UpdateFilters({ active, query }) {
  const filters = { all: "全部", ...categories };
  return <div className="update-tools">
    <nav className="update-filters" aria-label="按用途筛选">
      {Object.entries(filters).map(([slug, label]) => <a key={slug}
        aria-current={active === slug ? "page" : undefined}
        href={filterPath(slug, query)}>{label}</a>)}
    </nav>
    <form role="search" className="update-search" action="/updates" method="get">
      {active !== "all" && <input type="hidden" name="category" value={active} />}
      <input type="search" name="q" aria-label="搜索模型、厂商或功能" placeholder="搜索模型、厂商或功能"
        maxLength={64} enterKeyHint="search" defaultValue={query} />
      <button type="submit" aria-label="搜索动态"><Search size={19} /></button>
    </form>
  </div>;
}

export default function UpdateList({ active, query, filtered, matchCount }) {
  return <main className="shell updates-page" id="main" tabIndex="-1">
    <header className="updates-head">
      <h1 className="page-title">模型动态</h1>
      <p><CalendarCheck size={17} />核对至 <time dateTime={reviewedThrough}>{formatReview.format(new Date(reviewedThrough))}</time></p>
    </header>
    <UpdateFilters active={active} query={query} />
    {query && <div className="search-summary">
      <p role="status">“{query}” · {filtered.length} 条动态</p>
      <a href={filterPath(active)}><X size={15} />清除搜索</a>
    </div>}
    <div className={query ? "updates-body search-results" : "updates-body"}>
      <div className="update-timeline">
        {filtered.map(entry => <Update key={entry.id} entry={entry} />)}
        {!filtered.length && <div className="no-updates">
          {matchCount ? <>
            <h2>「{categories[active]}」中没有匹配的动态</h2>
            <a href={filterPath("all", query)}>查看其他分类中的 {matchCount} 条结果<ArrowRight size={16} /></a>
          </> : <>
            <h2>没有找到匹配的动态</h2>
            <p>试试更短的词，比如「混元」「Gemini」或「语音」。</p>
            <a href="/updates">查看全部动态<ArrowRight size={16} /></a>
          </>}
        </div>}
      </div>
      <Demos entries={filtered} />
    </div>
    <footer className="updates-footer">
      <p>按北京时间排列。公告只注明日期时，沿用原文日期。</p>
      <a href="#top"><ArrowUp size={15} />返回顶部</a>
    </footer>
  </main>;
}
