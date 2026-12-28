import { ChevronRight, CirclePlay, GalleryHorizontalEnd, Radio, SplitSquareHorizontal } from "lucide-react";
import { topicPath } from "../content/output-topics";
import { homeUpdates, readUpdates, shortDate, updatePath } from "../lib/model-updates";
import { resolveHomeSlots } from "../lib/output-catalog";
import { SelectionNotes } from "./WorkActions";
import WorkDetails, { attribution } from "./WorkDetails";
import { InteractiveWork, SoundWork } from "./Experiences";
import CaseVideo from "./CaseVideo";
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
      <a href="/" className="site-brand" aria-label="AI Now 首页">
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
        AI Now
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

function UpdateStrip({ topics }) {
  const picks = homeUpdates(readUpdates(topics));
  if (!picks.length) return null;
  return <section className="update-strip" aria-label="模型动态精选">
    <h2><a href="/updates"><Radio size={21} />模型动态</a></h2>
    {picks.map(({ id, date, teaser, demo }) => <a href={updatePath(demo ? "demo-" + id : id)} key={id}>
      <time dateTime={date}>{shortDate(date)}</time>
      {demo?.frames && <GalleryHorizontalEnd size={17} aria-label="对照取帧" />}
      {demo?.video && <span className="strip-demo"><span className="sr-only">看演示，</span>
        <PreviewImage src={demo.video.poster} alt="" width={56} height={32} />
        <CirclePlay size={19} aria-hidden="true" /></span>}
      {teaser}
    </a>)}
    <a href="/updates" aria-label="查看全部模型动态">全部<ChevronRight size={16} /></a>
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
  const { feature, photograph, studio, landscape, game, sound, motion, light, edit, restoration } = resolveHomeSlots(topics);
  return <>
    <SiteHeader topics={topics} />
    <main className="shell home-showcase" id="main" tabIndex="-1">
      <h1 className="sr-only">AI Now 作品精选</h1>
      <div className="front-row">
        {feature && <CaseVideo item={feature} featured preview />}
        {photograph && <PhotoGallery item={photograph} home priority />}
        {studio && <InteractiveWork item={studio} home priority />}
      </div>
      <UpdateStrip topics={topics} />
      <div className="hands-on">
        {landscape && <InteractiveWork item={landscape} home />}
        {game && <InteractiveWork item={game} home />}
        {sound && <SoundWork item={sound} home />}
      </div>
      <div className="media-duo light-study">
        {motion && <CaseVideo item={motion} featured />}
        {light && <InteractiveWork item={light} home />}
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
