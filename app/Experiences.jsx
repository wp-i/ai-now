"use client";

import { useEffect, useState } from "react";
import { CircleHelp, Gamepad2, Link2, Orbit, RefreshCw, Scan } from "lucide-react";
import { Dialog } from "./WorkActions";
import { WorkHeader } from "./WorkLabel";
import PreviewImage from "./PreviewImage";
import { smallImage, thumbnail } from "../lib/preview-assets";
import { pauseOtherMedia } from "./media-playback";
import { WaveformTrack } from "./AudioSamples";
import "./experiences.css";

function Workspace({ item, url, onClose }) {
  const [reload, setReload] = useState(0);
  const [status, setStatus] = useState("loading");
  useEffect(() => {
    if (status !== "loading") return;
    const timer = setTimeout(() => setStatus("slow"), 12000);
    return () => clearTimeout(timer);
  }, [status, reload]);

  return <Dialog className="work-dialog" title={item.title} onClose={onClose}>
    <header>
      <h2>{item.title}</h2>
      <p>{item.experience.hint}</p>
      <div className="workspace-actions">
        <button aria-label="重新载入原作" title="重新载入原作" onClick={() => {
          setStatus("loading");
          setReload(n => n + 1);
        }}><RefreshCw size={17} /></button>
        <a href={url} target="_blank" rel="noopener noreferrer"><Link2 size={17} />独立打开</a>
      </div>
    </header>
    {status !== "ready" && <p role="status" className="workspace-loading">
      {status === "slow"
        ? <><CircleHelp size={19} />加载时间较长，可重新载入或<a href={url} target="_blank" rel="noopener noreferrer">独立打开</a></>
        : "正在加载原作…"}
    </p>}
    <iframe key={reload} src={url} title={item.title + "，原作互动区"}
      onLoad={() => setStatus("ready")} onError={() => setStatus("slow")}
      sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-downloads allow-popups"
      allow="fullscreen; gamepad" />
  </Dialog>;
}

export function InteractiveWork({ item, home = false, priority = false, compactCover = false }) {
  const { experience, title, tagline, topic } = item;
  const { worlds, cover, action, alt } = experience;
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const planet = worlds?.[active];
  const poster = planet?.cover ?? cover;
  const small = compactCover && experience.coverWidth > 800;
  const launch = home && planet ? "转动" + planet.label : action;
  const Icon = worlds ? Orbit : topic === "software" ? Gamepad2 : Scan;

  function start(event) {
    pauseOtherMedia(event.currentTarget);
    setOpen(true);
  }

  return <div className={"work-stage " + topic + "-stage"} data-work={item.id}>
    <PreviewImage className="work-image" src={small ? smallImage(poster) : poster} alt={planet?.label ?? alt}
      srcWidth={small ? 800 : experience.coverWidth} sizes={home ? "(max-width: 730px) 94vw, (max-width: 1500px) 46vw, 700px" : "(max-width: 900px) 95vw, (max-width: 1500px) 62vw, 920px"}
      priority={priority} />
    <WorkHeader item={item} home={home} />
    <div className="work-intro" aria-live="polite" aria-atomic="true">
      <h2>{title}</h2>
      <p>{tagline}</p>
    </div>
    <div className="stage-foot">
      <button className="launch-work" onClick={start} aria-haspopup="dialog" aria-label={launch + "，" + title}>
        <Icon size={18} />{launch}
      </button>
      {worlds && <div className="pick-world" role="group" aria-label="选择行星">
        {worlds.map((world, i) => <button key={world.label} onClick={() => setActive(i)}
          aria-pressed={active === i} aria-label={world.label} title={world.label}>
          <PreviewImage src={thumbnail(world.cover)} alt="" />
        </button>)}
      </div>}
    </div>
    {open && <Workspace item={item} url={planet?.url ?? experience.url} onClose={() => setOpen(false)} />}
  </div>;
}

export function SoundWork({ item, home = false }) {
  const [playing, setPlaying] = useState(false);
  return <div className="sound-stage audio-output" data-work={item.id} data-playing={playing}>
    <div className="record" aria-hidden="true" />
    <WorkHeader item={item} home={home} />
    <div className="sound-title">
      <h2>{item.title}</h2>
      <span>{item.tagline ?? item.role}</span>
    </div>
    <WaveformTrack track={item.tracks?.[0] ?? item.audio} alternatives={item.tracks}
      cues={home ? undefined : item.cues} onPlayback={setPlaying} title={item.title} />
  </div>;
}
