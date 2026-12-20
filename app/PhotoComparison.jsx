"use client";

import { useState } from "react";
import ImageComparison from "./ImageComparison";
import PreviewImage from "./PreviewImage";

function comparisonFor(item) {
  if (item.comparison) return { label: item.title, ...item.comparison };
  const { before, after } = item.restoration;
  return {
    before: before.src, after: after.src, beforeAlt: before.alt, afterAlt: after.alt,
    width: before.width, height: before.height, label: item.title,
    references: false, beforeLabel: "修复前", afterLabel: "修复后",
  };
}

export default function PhotoComparison({ item, home = false }) {
  const media = comparisonFor(item);
  const [split, setSplit] = useState(!item.restoration);
  return <div className="photo-comparison" data-portrait={media.width < media.height}>
    {!home && <div className="compare-toolbar">
      <div className="mode-switch" role="group" aria-label={item.title + "，对照方式"}>
        <button aria-pressed={split} onClick={() => setSplit(true)}>滑动</button>
        <button aria-pressed={!split} onClick={() => setSplit(false)}>并排</button>
      </div>
      <div className="original-links">
        {["before", "after"].map(side => {
          const { width, height } = item.restoration?.[side] ?? media;
          return <a key={side} href={media[side]} target="_blank" rel="noopener noreferrer">
            {media[side + "Label"]}<span> {width} × {height}</span>
          </a>;
        })}
      </div>
    </div>}
    {split ? <ImageComparison media={media} /> :
      <div className="side-pair">
        {["before", "after"].map(side => <a key={side} href={media[side]} target="_blank" rel="noopener noreferrer">
          <PreviewImage src={media[side]} alt={media[side + "Alt"]}
            width={item.restoration?.[side].width ?? media.width} height={item.restoration?.[side].height ?? media.height} />
          <span className="comparison-side comparison-left">{media[side + "Label"]}</span>
        </a>)}
      </div>}
  </div>;
}
