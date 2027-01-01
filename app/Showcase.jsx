import { brandName } from "../lib/brand";
import { ChevronRight, CirclePlay, GalleryHorizontalEnd, Images, MousePointer2, Newspaper, Radio, SplitSquareHorizontal, Timer } from "lucide-react";
import { topicPath } from "../content/output-topics";
import { homeSpotlights, homeUpdates, readUpdates, shortDate, updatePath } from "../lib/model-updates";
import { resolveHomeSlots } from "../lib/output-catalog";
import { SelectionNotes } from "./WorkActions";
import WorkDetails, { attribution } from "./WorkDetails";
import { InteractiveWork, SoundWork } from "./Experiences";
import CaseVideo from "./CaseVideo";
import MotionPair from "./MotionPair";
import { LayerStudy } from "./OutputStudies";
import PreviewImage from "./PreviewImage";
import FilmComparison from "./FilmComparison";
import PhotoComparison from "./PhotoComparison";
import PhotoGallery from "./PhotoGallery";
import "./showcase.css";
import "./front-page.css";

export function SiteHeader({ topics, active }) {
  return <header className="site-header" id="top">
    <div className="shell">
      <a className="skip-link" href="#main">跳到内容</a>
      <a href="/" className="site-brand" aria-label={brandName + " 首页"}>
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
        {brandName}
      </a>
      <nav className="topic-navigation" aria-label="主导航">
        <a href="/" aria-current={active ? undefined : "page"}>首页</a>
        <a href="/updates" aria-current={active === "updates" ? "page" : undefined}>模型动态</a>
        {topics.map(topic => <a key={topic.slug} href={topicPath(topic.slug)}
          aria-current={active === topic.slug ? "page" : undefined}>{topic.nav ?? topic.name}</a>)}
      </nav>
      <SelectionNotes />
    </div>
  </header>;
}

function UpdatePick({ entry }) {
  const { id, date, teaser, demo, examples } = entry;
  const poster = demo?.cut?.after.src ?? demo?.film?.poster ?? demo?.report?.image.src ??
    demo?.study?.cover.src ?? demo?.video?.poster ?? examples[0]?.cover;
  const longest = demo?.trial && Math.max(...demo.trial.tasks.map(task => task.seconds));
  const [Icon, action] = demo?.cut ? [SplitSquareHorizontal, "只重拍 " + demo.cut.replaced + " 秒"] :
    demo?.report ? [Newspaper, demo.report.stats[0].value + " · " + demo.report.stats[2].value] :
    demo?.film ? [CirclePlay, demo.film.duration + " · " + demo.film.model] :
    demo?.trial ? [Timer, "任务计时"] : demo?.study ? [Images, "参考对照"] :
    demo?.video ? [CirclePlay, "看原片"] : [null, entry.provider];
  return <a className="update-pick" href={updatePath(id)}>
    {demo?.trial ? <span className="pick-image pick-chart" aria-hidden="true">
      {demo.trial.tasks.map(row => <i key={row.label} style={{ width: row.seconds / longest * 100 + "%" }} />)}
      <MousePointer2 fill="currentColor" />
    </span> : poster && <span className="pick-image" data-cut={Boolean(demo?.cut)} data-report={Boolean(demo?.report)}
      data-portrait={demo?.video?.aspect === "9 / 16"}>
      <PreviewImage src={poster} alt="" />
    </span>}
    <span className="pick-copy">
      <span className="pick-meta">
        <time dateTime={date}>{shortDate(date)}</time>
        {Icon && <Icon size={15} aria-hidden="true" />}{action}
      </span>
      <strong>{teaser}</strong>
    </span>
    <ChevronRight className="pick-arrow" size={16} aria-hidden="true" />
  </a>;
}

function UpdateStrip({ entries }) {
  const picks = homeUpdates(entries);
  if (!picks.length) return null;
  return <section className="update-strip" aria-label="模型动态精选">
    <a className="strip-heading" href="/updates" aria-label="查看全部模型动态">
      <h2><Radio size={20} aria-hidden="true" />模型动态</h2>
      <span>全部 {entries.length} 条<ChevronRight size={15} aria-hidden="true" /></span>
    </a>
    <div className="update-picks">
      {picks.map(entry => <UpdatePick key={entry.id} entry={entry} />)}
    </div>
  </section>;
}

function HomeSection({ title, link, href, icon: Icon, item, children }) {
  return <section className="media-section" id={item?.id}>
    <header>
      <h2><Icon size={22} strokeWidth={1.9} />{title}</h2>
      <a href={href}>{link}</a>
    </header>
    {children}
    {item && <div className="home-caption">
      <h3><a href={topicPath(item.topic) + "#" + item.id}>{item.title}</a></h3>
      <span>{attribution(item)}</span>
    </div>}
  </section>;
}

export function HomeShowcase({ topics }) {
  const { feature, photograph, studio, landscape, game, sound, motion, tracking, light, edit, restoration } = resolveHomeSlots(topics);
  const entries = readUpdates(topics);
  const { clip, scenes, layers, pair, video } = homeSpotlights(entries);
  const lead = topics.find(topic => topic.slug === "video")?.items.find(item => item.id === clip?.demo.clip) ?? feature;
  return <>
    <SiteHeader topics={topics} />
    <main className="shell home-showcase" id="main" tabIndex="-1">
      <h1 className="sr-only">{brandName} 作品精选</h1>
      <div className="front-row feature-stage">
        {lead && <CaseVideo item={lead} featured priority />}
        {scenes && <a className="study-link" href={updatePath(scenes.id)}>
          <PreviewImage src={scenes.demo.scenes[0].src} alt={scenes.demo.scenes[0].alt} priority />
          <span className="tile-tag">{scenes.demo.model} · {shortDate(scenes.date)}</span>
          <strong>{scenes.teaser ?? scenes.demo.title}</strong>
          <span className="tile-verb"><Images size={15} />{scenes.demo.scenes.length} 部样片</span>
        </a>}
        {layers && <LayerStudy demo={layers.demo} homeLink={updatePath(layers.id)}
          stamp={layers.demo.model + " · " + shortDate(layers.date)} />}
      </div>
      <UpdateStrip entries={entries} />
      {pair && <section className="home-pair" aria-label={pair.title}>
        <header>
          <div><h2>{pair.title}</h2><p>{pair.headline}</p></div>
          <a href={updatePath(pair.id)}>实测出处<ChevronRight size={16} /></a>
        </header>
        <MotionPair demo={pair.demo} source={pair.source} />
      </section>}
      <div className="media-duo light-study">
        {motion && <CaseVideo item={motion} featured />}
        {tracking && <CaseVideo item={tracking} featured />}
      </div>
      <div className="front-row more-studies">
        {photograph && <PhotoGallery item={photograph} home />}
        {studio && <InteractiveWork item={studio} home />}
      </div>
      <div className="hands-on">
        {landscape && <InteractiveWork item={landscape} home />}
        {game && <InteractiveWork item={game} home />}
        {sound && <SoundWork item={sound} home />}
      </div>
      <div className="media-duo light-study">
        {light && <InteractiveWork item={light} home />}
        {video && <HomeSection title={video.demo.title} icon={CirclePlay} link={video.title} href={updatePath(video.id)}>
          <CaseVideo item={{ ...video.demo, source: video.source }} />
        </HomeSection>}
      </div>
      <div className="media-duo compare-row">
        {edit && <HomeSection item={edit} title="照片编辑" icon={GalleryHorizontalEnd}
          link="编辑与修复" href={topicPath("images") + "#scene-edits"}>
          <PhotoComparison item={edit} home />
        </HomeSection>}
        {restoration && <HomeSection item={restoration} title="实拍视频修复" icon={SplitSquareHorizontal}
          link="逐帧对照" href={topicPath("video") + "#video-restoration"}>
          <FilmComparison media={restoration.video} />
        </HomeSection>}
      </div>
    </main>
  </>;
}

const imageGroups = [
  { id: "street-photos", name: "生成图像", match: item => item.images },
  { id: "scene-edits", name: "照片编辑", match: item => item.comparison },
  { id: "upscale", name: "老照片修复", match: item => item.restoration },
];

function chaptersFor(topic) {
  if (topic.slug === "images") return imageGroups.map(({ id, name, match }) =>
    ({ id, name, items: topic.items.filter(match) })).filter(group => group.items.length);
  if (topic.sections) return topic.sections.map(({ id, name }) =>
    ({ id, name, items: topic.items.filter(item => item.section === id) })).filter(group => group.items.length);
  return [{ id: topic.legacyAnchor, items: topic.items }];
}

function Sample({ item, priority }) {
  if (item.topic === "audio") return <SoundWork item={item} />;
  if (item.experience) return <InteractiveWork item={item} priority={priority} />;
  if (item.images) return <PhotoGallery item={item} priority={priority} />;
  if (item.comparison || item.restoration) return <PhotoComparison item={item} />;
  if (item.section === "video-restoration") return <FilmComparison media={item.video} inspect />;
  return <CaseVideo item={item} inspect />;
}

export function TopicShowcase({ topics, topic }) {
  const chapters = chaptersFor(topic);
  const jumps = chapters.length > 1 ? chapters : topic.items.map(item => ({ id: item.id, name: item.shortTitle ?? item.title }));
  return <>
    <SiteHeader topics={topics} active={topic.slug} />
    <main className={"shell topic-showcase topic-" + topic.slug} id="main" tabIndex="-1">
      <header className="topic-intro">
        <div>
          <h1 className="page-title">{topic.name}</h1>
          <p>{topic.description}</p>
        </div>
        {jumps.length > 1 && <nav aria-label={topic.name + "专题目录"} className="chapter-links">
          {jumps.map(jump => <a href={"#" + jump.id} key={jump.id}>{jump.name}</a>)}
        </nav>}
      </header>
      {chapters.map((chapter, index) => <section key={chapter.id ?? topic.slug} id={chapter.id}
        className="topic-chapter" aria-label={chapter.name ?? topic.name}>
        {chapter.name && <h2>{chapter.name}</h2>}
        <div className={chapter.id === "street-photos" ? "still-grid" : "work-list"}>
          {chapter.items.map((item, rank) => <article id={item.id} key={item.id} aria-label={item.title}
            style={item.images ? { "--photo-ratio": item.images[0].width / item.images[0].height } : undefined}>
            <Sample item={item} priority={index === 0 && (rank === 0 || (item.images && rank === 1))} />
            <WorkDetails item={item} title={!item.experience && item.topic !== "audio"} />
          </article>)}
        </div>
      </section>)}
    </main>
  </>;
}
