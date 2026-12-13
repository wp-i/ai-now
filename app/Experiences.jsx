"use client";

import { useState } from "react";
import { ChevronRight, Gamepad2, Globe, Headphones, Link2, Orbit, Scan } from "lucide-react";
import { topicPath } from "../content/output-topics";
import { Dialog } from "./PhotoGallery";
import { pauseOtherMedia } from "./media-playback";
import { WaveformTrack } from "./AudioSamples";

function SectionLabel({ item, home }) {
  const topics = {
    audio: { icon: Headphones, name: "声音" },
    software: { icon: Gamepad2, name: "游戏" },
    creative: { icon: Globe, name: "网页" },
  };
  const { icon: Icon, name } = topics[item.topic];
  const contents = <><Icon size={18} />{home ? name : item.role}</>;
  return home
    ? <a className="work-label" href={topicPath(item.topic)} aria-label={"浏览" + name + "专题"}>{contents}<ChevronRight size={15} /></a>
    : <span className="work-label">{contents}</span>;
}

function Workspace({ item, url, onClose }) {
  return <Dialog className="work-dialog" title={item.title} onClose={onClose}>
    <header>
      <h2>{item.title}</h2>
      <p>{item.experience.hint}</p>
      <a href={url} target="_blank" rel="noopener noreferrer">独立打开<Link2 size={16} /></a>
    </header>
    <iframe src={url} title={item.title + "，原作互动区"}
      sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-downloads allow-popups"
      allow="fullscreen; gamepad" />
  </Dialog>;
}

export function InteractiveWork({ item, home = false }) {
  const { worlds, cover, action, alt } = item.experience;
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const planet = worlds?.[active];
  const Icon = worlds ? Orbit : item.topic === "software" ? Gamepad2 : Scan;

  function start(event) {
    pauseOtherMedia(event.currentTarget);
    setOpen(true);
  }

  return <div className="work-stage" data-work={item.id}>
    <img className="work-image" src={planet?.cover ?? cover} alt={planet?.label ?? alt}
      loading={home || worlds ? "eager" : "lazy"} fetchPriority={worlds ? "high" : "auto"} />
    <SectionLabel item={item} home={home} />
    <div className="work-intro">
      <h2>{item.title}</h2>
      <p>{item.product}</p>
      <button className="launch-work" onClick={start} aria-haspopup="dialog" aria-label={action + "，" + item.title}>
        <Icon size={18} />{action}
      </button>
    </div>
    {worlds && <div className="pick-world" role="group" aria-label="选择行星">
      {worlds.map((world, i) => <button key={world.label} onClick={() => setActive(i)}
        aria-pressed={active === i} aria-label={world.label} title={world.label}>
        <img src={world.cover} alt="" fetchPriority="low" />
      </button>)}
    </div>}
    {open && <Workspace item={item} url={planet?.url ?? item.experience.url} onClose={() => setOpen(false)} />}
  </div>;
}

export function SoundWork({ item, home = false }) {
  const [playing, setPlaying] = useState(false);
  return <div className="sound-stage audio-output" data-work={item.id} data-playing={playing}>
    <div className="record" aria-hidden="true" />
    <SectionLabel item={item} home={home} />
    <div className="sound-title">
      <h2>{item.title}</h2>
      <span>{item.product}</span>
    </div>
    <WaveformTrack track={item.tracks?.[0] ?? item.audio} alternatives={item.tracks}
      cues={home ? undefined : item.cues} onPlayback={setPlaying} title={item.title} />
  </div>;
}

export function ExperienceCollection({ topic }) {
  const audio = topic.slug === "audio";
  return <div id={topic.legacyAnchor} className={"work-list work-list-" + topic.slug}>
    {topic.items.map(item => <article id={item.id} key={item.id}>
      {audio ? <SoundWork item={item} /> : <InteractiveWork item={item} />}
      <div className="work-detail">
        <p>{item.summary}</p>
        <p className="work-limit">{item.limit}</p>
        <a className="output-source" href={item.source.url} target="_blank" rel="noopener noreferrer">
          {item.source.label}<Link2 size={15} />
        </a>
      </div>
    </article>)}
  </div>;
}
