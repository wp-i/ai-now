"use client";

import { useState } from "react";
import PreviewImage from "../PreviewImage";

// The published timeline is one 832×260 SVG. Each 199×226 viewport
// displays a single source frame, leaving the original file intact.
function Frame({ src, index, time, fixed }) {
  return <figure className="study-frame">
    <PreviewImage src={src} alt={"海边对话，" + time}
      style={{ left: -(index * 211 / 199) * 100 + "%" }} />
    <figcaption aria-live={fixed ? undefined : "polite"}>
      {fixed && <span>起点</span>}{time}
    </figcaption>
  </figure>;
}

export default function FrameStudy({ frames }) {
  const { src, times } = frames;
  const [selected, setSelected] = useState(times.length - 1);
  return <div className="frame-study">
    <div className="study-pair">
      <Frame src={src} index={0} time={times[0]} fixed />
      <Frame src={src} index={selected} time={times[selected]} />
    </div>
    <div className="study-controls" role="group" aria-label="切换右侧画面时间">
      {times.slice(1).map((time, i) => <button type="button" key={time} aria-pressed={selected === i + 1}
        onClick={() => setSelected(i + 1)}>{time}</button>)}
    </div>
  </div>;
}
