import { Aperture, ChevronRight, Clapperboard, GalleryHorizontalEnd, Radio, SplitSquareHorizontal } from "lucide-react";
import { topicPath } from "../content/output-topics";
import { readUpdates, shortDate, updatePath } from "../lib/model-updates";
import { SelectionNotes } from "./WorkActions";
import WorkDetails, { attribution } from "./WorkDetails";
import { InteractiveWork, SoundWork, WebSpotlight } from "./Experiences";
import CaseVideo from "./CaseVideo";
import FilmComparison from "./FilmComparison";
import PhotoComparison from "./PhotoComparison";
import PhotoGallery from "./PhotoGallery";
import "./showcase.css";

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
  const picks = readUpdates(topics).filter(entry => entry.teaser).slice(0, 3);
  if (!picks.length) return null;
  return <section className="update-strip" aria-label="模型动态精选">
    <h2><a href="/updates"><Radio size={21} />模型动态</a></h2>
    {picks.map(({ id, date, teaser }) => <a href={updatePath(id)} key={id}>
      <time dateTime={date}>{shortDate(date)}</time>{teaser}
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
  const forTopic = slug => topics.find(topic => topic.slug === slug)?.homeItems ?? [];
  const web = forTopic("creative");
  const [sound] = forTopic("audio");
  const [game] = forTopic("software");
  const photos = forTopic("images").filter(item => item.images);
  const edit = forTopic("images").find(item => item.comparison);
  const clip = forTopic("video").find(item => item.section === "generated-clips");
  const film = forTopic("video").find(item => item.section === "video-restoration");
  return <>
    <SiteHeader topics={topics} />
    <main className="shell home-showcase" id="main" tabIndex="-1">
      <h1 className="sr-only">AI Now 作品精选</h1>
      <div className="interactive-leads">
        {web.length > 0 && <WebSpotlight items={web} />}
        {sound && <SoundWork item={sound} home />}
        {game && <InteractiveWork item={game} home />}
      </div>
      <UpdateStrip topics={topics} />
      <div className="media-duo">
        {photos.length > 0 && <HomeSection title="生成图像" icon={Aperture} link="图像专题" href={topicPath("images")}>
          <PhotoGallery photos={photos} home />
        </HomeSection>}
        {clip && <HomeSection item={clip} title="生成视频" icon={Clapperboard} link="视频专题" href={topicPath("video")}>
          <CaseVideo item={clip} preview />
        </HomeSection>}
      </div>
      <div className="media-duo compare-row">
        {edit && <HomeSection item={edit} title="照片编辑" icon={GalleryHorizontalEnd}
          link="编辑与修复" href={topicPath("images") + "#scene-edits"}>
          <PhotoComparison item={edit} home />
        </HomeSection>}
        {film && <HomeSection item={film} title="实拍视频修复" icon={SplitSquareHorizontal}
          link="逐帧对照" href={topicPath("video") + "#video-restoration"}>
          <FilmComparison media={film.video} />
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
  if (item.images) return <PhotoGallery photos={[item]} priority={priority} />;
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
