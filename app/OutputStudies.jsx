"use client";

import { useState } from "react";
import { ArrowUpRight, Check, ChevronRight } from "lucide-react";
import PreviewImage from "./PreviewImage";
import "./output-studies.css";

const colors = [
  { id: "ocean", label: "深蓝" },
  { id: "peach", label: "杏色" },
  { id: "pearl", label: "白色" },
  { id: "grid", label: "棋盘格" },
];

export function LayerStudy({ demo, homeLink, stamp }) {
  const [index, setIndex] = useState(0);
  const [color, setColor] = useState(colors[0]);
  const current = demo.layers[index];
  return <div className={homeLink ? "layer-study layer-tile" : "layer-study"}>
    <div className={"layer-preview tint-" + color.id}>
      <PreviewImage src={current.src} alt={current.alt} priority={Boolean(homeLink)} />
      {homeLink && <a href={homeLink}>
        <span className="tile-tag">{stamp}</span>
        <strong>{demo.title}<ChevronRight size={19} /></strong>
      </a>}
      <div className="layer-switches" role="group" aria-label="切换透明图的底色">
        {colors.map(tint => <button type="button" key={tint.id} aria-pressed={color.id === tint.id}
          title={tint.label} aria-label={tint.label + "背景"} onClick={() => setColor(tint)}>
          <span className={"tint-" + tint.id}>{color.id === tint.id && <Check size={15} strokeWidth={3} />}</span>
        </button>)}
      </div>
    </div>
    {!homeLink && <div className="sample-chooser" role="group" aria-label="切换千问透明图">
      {demo.layers.map((sample, i) => <button type="button" key={sample.src} aria-pressed={i === index}
        onClick={() => setIndex(i)}>{sample.title}</button>)}
    </div>}
    <span className="sr-only" aria-live="polite">{current.title}，{color.label}背景</span>
  </div>;
}

export function SceneStudy({ demo, source }) {
  const [index, setIndex] = useState(0);
  const current = demo.scenes[index];
  return <div className="scene-study">
    <a href={source.url} target="_blank" rel="noopener noreferrer" className="scene-window">
      <PreviewImage src={current.src} alt={current.alt} />
      <span className="tile-tag">{current.title} · {current.duration} 秒</span>
      <span className="tile-verb">去 VidMuse 看原片<ArrowUpRight size={16} /></span>
    </a>
    <div className="sample-chooser" role="group" aria-label="切换 MAGI-2.5 样片封面">
      {demo.scenes.map((scene, i) => <button type="button" key={scene.src} aria-pressed={i === index}
        onClick={() => setIndex(i)}><PreviewImage src={scene.src} alt="" />{scene.title}</button>)}
    </div>
    <div className="scene-note" aria-live="polite">
      <p>{current.cue}</p>
      <span>原站选「核心场景」→「{current.category}」</span>
    </div>
  </div>;
}
