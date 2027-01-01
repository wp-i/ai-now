import { CalendarCheck, CalendarDays, Check, ChevronDown, CirclePlay, Expand, ExternalLink, Search, X } from "lucide-react";
import { categories, filterPath, hasPreview, shortDate, updatePath } from "../../lib/model-updates";
import { reviewedThrough } from "../../content/model-updates";
import { CopyLink } from "../WorkActions";
import CaseVideo from "../CaseVideo";
import MotionPair from "../MotionPair";
import FilmLink from "../FilmLink";
import { CutStudy, LayerStudy, SceneStudy } from "../OutputStudies";
import FrameStudy from "./FrameStudy";
import ReferenceStudy from "./ReferenceStudy";
import DesktopTrial from "./DesktopTrial";
import PreviewImage from "../PreviewImage";
import "../image-comparison.css";
import "./updates.css";

const formatReview = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai", year: "numeric", month: "long", day: "numeric",
});

function SourceLink({ source }) {
  return <a href={source.url} target="_blank" rel="noopener noreferrer">
    {source.label}<ExternalLink size={14} aria-hidden="true" />
  </a>;
}

// Keep the original demo fragments valid for shared links. A preview always
// travels with its own model, including when the list is filtered or reordered.
function Preview({ entry }) {
  const { id, title, demo, source, examples } = entry;
  const work = examples[0];
  return <section id={"demo-" + id} className="release-demo" aria-label={demo?.title ?? work.title}>
    {demo?.cut ? <CutStudy demo={demo} /> :
      demo?.layers ? <LayerStudy demo={demo} /> :
      demo?.scenes ? <SceneStudy demo={demo} source={source} /> :
      demo?.report ? <a className="report-image" href={demo.report.image.src} target="_blank" rel="noopener noreferrer">
      <PreviewImage src={demo.report.image.src} alt={demo.report.image.alt} />
      <span><Expand size={14} />查看报道截图</span>
    </a> :
      demo?.film ? <FilmLink entry={entry} /> :
      demo?.pair ? <MotionPair demo={demo} source={source} /> :
      demo?.page ? <a className="document-image" href={demo.page.src} target="_blank" rel="noopener noreferrer">
        <PreviewImage src={demo.page.src} alt={demo.page.alt} />
        <span><Expand size={14} />打开整页标注</span>
      </a> :
      demo?.trial ? <DesktopTrial trial={demo.trial} /> :
      demo?.study ? <ReferenceStudy demo={demo} /> :
      demo?.frames ? <FrameStudy frames={demo.frames} /> :
      demo?.video?.references ? <div className="portrait-study">
        <div className="portrait-refs" role="group" aria-label="三张参考图">
          {demo.video.references.map((photo, i) => <a key={photo.src} href={photo.src} target="_blank"
            rel="noopener noreferrer" aria-label={"打开参考图 " + (i + 1) + "，" + photo.alt}>
            <PreviewImage src={photo.src} alt={photo.alt} /><ExternalLink size={14} />
          </a>)}
        </div>
        <CaseVideo item={{ ...demo, source }} inspect />
      </div> : demo?.video ? <CaseVideo item={{ ...demo, source }} /> : <a className="example-link" href={work.url}>
      {work.cover && <PreviewImage src={work.cover} srcWidth={work.width}
        sizes="(max-width: 780px) 90vw, 460px" alt={work.title} />}
      <span>查看作品</span>
    </a>}
    {!demo?.report && !demo?.scenes && !demo?.cut && <div className="demo-caption">
      <h3>{demo?.title ?? work.title}</h3>
      <span>{demo?.kind ?? work.role}</span>
    </div>}
    {(demo?.report || demo?.scenes) && <div className="report-credit">{demo.kind}</div>}
    <a className="demo-return" href={"#" + id}>{title}</a>
  </section>;
}

function Update({ entry }) {
  const { date, title, headline, summary, access, provider, source, detail, category, id, examples, demo } = entry;
  const extra = hasPreview(entry) && entry.collapsedPreview;
  const preview = !extra && hasPreview(entry);
  const followUp = entry.testLink && <a href={entry.testLink.url}>{entry.testLink.label}</a>;
  return <article className={preview ? "update-entry has-preview" : "update-entry"} id={id} aria-label={title}>
    <time dateTime={date}>{shortDate(date)}</time>
    <div className="update-copy">
      <div className="update-category">{provider}<span>{categories[category]}</span></div>
      <h2>{title}</h2>
      <h3>{headline}</h3>
      {extra && <details className="update-notes demo-disclosure">
        <summary>{extra}<ChevronDown size={16} aria-hidden="true" /></summary>
        {demo?.cut && <div className="cut-timeline" role="group" aria-label="成片剪辑时间线">
          <strong style={{ flexGrow: demo.cut.kept }}>保留前 {demo.cut.kept} 秒</strong>
          <strong style={{ flexGrow: demo.cut.replaced }}>补拍 {demo.cut.replaced} 秒</strong>
        </div>}
        {demo?.report && <dl className="report-stats">
          {demo.report.stats.map(stat => <div key={stat.label}>
            <dt>{stat.label}</dt><dd>{stat.value}</dd>
          </div>)}
        </dl>}
        <Preview entry={entry} />
      </details>}
      {demo?.inputs && <div className="input-counts">
        <strong>一次最多参考 {demo.inputs.reduce((total, item) => total + item.maximum, 0)} 份素材</strong>
        <div className="input-ruler" aria-hidden="true">
          {demo.inputs.map(item => <i key={item.name} style={{ flex: item.maximum }} />)}
        </div>
        <ul>{demo.inputs.map(item => <li key={item.name}>{item.name} {item.maximum} {item.unit}</li>)}</ul>
      </div>}
    </div>
    {preview && <Preview entry={entry} />}
    <div className="update-details">
      {(preview || entry.testLink) && <div className="update-related">
        {!entry.testLink?.inNotes && followUp}
        {demo?.study && <SourceLink source={demo.study.original} />}
        {demo?.trial && <>
          <SourceLink source={demo.trial.official} />
          <SourceLink source={demo.trial.access} />
        </>}
        {demo?.video && !demo.clip && <a href={"#demo-" + id}><CirclePlay size={17} />{demo.video.references ? "看原片" : "看演示"} · {demo.title}</a>}
        {demo?.frames && <a href={demo.frames.src} target="_blank" rel="noopener noreferrer">查看四帧原图<ExternalLink size={14} /></a>}
        {(entry.testLink?.examples ?? examples).map(example => <a key={example.id} href={example.url}>
          {example.topic === "video" && <CirclePlay size={17} />}{demo?.report && "另看可灵官方样片 · "}{example.title}
          {example.duration && " · " + Math.round(example.duration) + " 秒"}
        </a>)}
      </div>}
      <details className="update-notes">
        <summary>{demo?.report ? "制作经过与下架说明" : demo?.film || demo?.clip ? "制作过程" :
          demo?.cut ? "剪辑记录" :
          demo?.pair || demo?.trial ? "实测方法与限制" : "详情与使用说明"}<ChevronDown size={16} /></summary>
        <p>{summary}</p>
        <p className="update-access">{access}</p>
        {entry.testLink?.inNotes && <div className="update-related">{followUp}</div>}
        {demo?.trial && <p className="trial-availability">{demo.trial.availability}</p>}
      </details>
      <div className="work-actions">
        <SourceLink source={source} />
        {demo?.trial && <SourceLink source={demo.trial.otherTest} />}
        {detail && <SourceLink source={detail} />}
        <CopyLink href={updatePath(id)} kind="动态" title={title} />
      </div>
    </div>
  </article>;
}

function UpdateFilters({ active, query, scope, count }) {
  const { recent, withMedia } = scope;
  return <>
    <div className="update-tools">
      <nav className="update-filters" aria-label="按用途筛选">
        {Object.entries({ all: "全部", ...categories }).map(([slug, label]) => <a key={slug}
          aria-current={active === slug ? "page" : undefined}
          href={filterPath(slug, query, scope)}>{label}</a>)}
      </nav>
      <form role="search" className="update-search" action="/updates" method="get">
        {active !== "all" && <input type="hidden" name="category" value={active} />}
        {recent && <input type="hidden" name="range" value="week" />}
        {withMedia && <input type="hidden" name="media" value="1" />}
        <input type="search" name="q" aria-label="搜索模型、厂商或功能" placeholder="搜索模型、厂商或功能"
          maxLength={64} enterKeyHint="search" defaultValue={query} />
        <button type="submit" aria-label="搜索动态"><Search size={19} /></button>
      </form>
    </div>
    <div className="update-options">
      <nav aria-label="按时间和内容筛选">
        <a href={filterPath(active, query, { ...scope, recent: !recent })}
          data-selected={recent} aria-label={recent ? "取消筛选近 7 天" : "筛选近 7 天"}>
          {recent ? <Check size={16} /> : <CalendarDays size={16} />}近 7 天
        </a>
        <a href={filterPath(active, query, { ...scope, withMedia: !withMedia })}
          data-selected={withMedia} aria-label={withMedia ? "取消筛选演示与作品" : "筛选演示与作品"}>
          {withMedia ? <Check size={16} /> : <CirclePlay size={16} />}演示与作品
        </a>
      </nav>
      <div className="search-summary">
        <p role="status">{query && "“" + query + "” · "}{count} 条动态</p>
        {query && <a href={filterPath(active, "", scope)}><X size={15} />清除搜索</a>}
      </div>
    </div>
  </>;
}

export default function UpdateList({ active, query, filtered, matchCount, totalMatches, recent, withMedia }) {
  const scope = { recent, withMedia };
  return <main className="shell updates-page" id="main" tabIndex="-1">
    <header className="updates-head">
      <h1 className="page-title">模型动态</h1>
      <p><CalendarCheck size={17} />核对至 <time dateTime={reviewedThrough}>{formatReview.format(new Date(reviewedThrough))}</time></p>
    </header>
    <UpdateFilters active={active} query={query} scope={scope} count={filtered.length} />
    <div className="update-timeline">
      {filtered.map(entry => <Update key={entry.id} entry={entry} />)}
      {!filtered.length && <div className="no-updates">
        {matchCount ? <>
          <h2>「{categories[active]}」中没有匹配的动态</h2>
          <a href={filterPath("all", query, scope)}>查看其他分类中的 {matchCount} 条结果</a>
        </> : totalMatches ? <>
          <h2>当前筛选范围内没有动态</h2>
          <a href={filterPath("all", query)}>放宽筛选，查看全部 {totalMatches} 条结果</a>
        </> : <>
          <h2>没有找到匹配的动态</h2>
          <p>试试更短的词，比如「混元」「Gemini」或「语音」。</p>
          <a href="/updates">查看全部动态</a>
        </>}
      </div>}
    </div>
    <footer className="updates-footer">
      <p>按北京时间排列。公告只注明日期时，沿用原文日期。</p>
      <a href="#top">返回顶部</a>
    </footer>
  </main>;
}
