"use client";

import { useState } from "react";
import { Expand, ExternalLink } from "lucide-react";
import { Dialog } from "../WorkActions";
import PreviewImage from "../PreviewImage";

const labels = { cover: "样片封面", reference: "参考拼图" };

export default function ReferenceStudy({ demo }) {
  const [view, setView] = useState("cover");
  const [expanded, setExpanded] = useState(false);
  const { title, study } = demo;
  return <div className="reference-study">
    <button type="button" className="reference-picture" aria-haspopup="dialog"
      aria-label={"放大并对照" + title + "的参考拼图与样片封面"} onClick={() => setExpanded(true)}>
      <PreviewImage src={study[view].src} alt={study[view].alt} />
      <span><Expand size={15} aria-hidden="true" />放大对照</span>
    </button>
    <div className="study-controls" role="group" aria-label={"切换" + title + "的图片"}>
      {Object.entries(labels).map(([key, label]) => <button type="button" key={key}
        aria-pressed={key === view} onClick={() => setView(key)}>{label}</button>)}
    </div>
    <span className="sr-only" aria-live="polite">{study[view].alt}</span>
    {expanded && <Dialog title={title + " · 参考与成片对照"} className="reference-dialog" onClose={() => setExpanded(false)}>
      <h2>{title}</h2>
      <div className="reference-pair">
        {["reference", "cover"].map(key => <figure key={key}>
          <figcaption>
            {labels[key]}
            <a href={study[key].src} target="_blank" rel="noopener noreferrer" aria-label={"打开" + labels[key] + "原图"}>
              查看原图<ExternalLink size={14} />
            </a>
          </figcaption>
          <PreviewImage src={study[key].src} alt={study[key].alt} priority />
        </figure>)}
      </div>
    </Dialog>}
  </div>;
}
