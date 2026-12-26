"use client";

import { useEffect, useRef, useState } from "react";
import { Expand, Maximize, Minus, Plus } from "lucide-react";
import { Dialog } from "./WorkActions";
import { WorkHeader } from "./WorkLabel";
import PreviewImage from "./PreviewImage";
import { galleryImage } from "../lib/preview-assets";
import "./photo-gallery.css";

function OriginalViewer({ item, onClose }) {
  const photo = item.images[0];
  const viewport = useRef(null);
  const drag = useRef(null);
  const [scale, setScale] = useState(null);
  const [fit, setFit] = useState(1);

  useEffect(() => {
    const area = viewport.current;
    const observer = new ResizeObserver(() => {
      setFit(Math.min(1, area.clientWidth / photo.width, area.clientHeight / photo.height));
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, [photo]);

  const zoom = Math.max(fit, scale ?? fit);
  function changeZoom(next, point, focus) {
    const area = viewport.current;
    const x = point?.x ?? area.clientWidth / 2;
    const y = point?.y ?? area.clientHeight / 2;
    const centerX = focus ? focus.x * photo.width : (area.scrollLeft + x - Math.max(0, (area.clientWidth - photo.width * zoom) / 2)) / zoom;
    const centerY = focus ? focus.y * photo.height : (area.scrollTop + y - Math.max(0, (area.clientHeight - photo.height * zoom) / 2)) / zoom;
    const target = Math.min(3, Math.max(fit, next));
    setScale(target === fit ? null : target);
    requestAnimationFrame(() => area.scrollTo(centerX * target - x, centerY * target - y));
  }

  function actualSize() {
    // Position a new 1:1 view on the reviewed subject, not an arbitrary crop
    // around the middle. Keep the current centre if the user has already panned.
    const focal = zoom === fit && item.focalPoint?.match(/^(\d+)% (\d+)%$/);
    changeZoom(1, null, focal ? { x: Number(focal[1]) / 100, y: Number(focal[2]) / 100 } : undefined);
  }

  function startDrag(event) {
    if (event.button !== 0 || event.pointerType === "touch") return;
    const area = event.currentTarget;
    drag.current = { x: event.clientX, y: event.clientY, left: area.scrollLeft, top: area.scrollTop };
    area.setPointerCapture(event.pointerId);
  }

  function move(event) {
    const from = drag.current;
    if (!from) return;
    event.currentTarget.scrollTo(from.left + from.x - event.clientX, from.top + from.y - event.clientY);
  }

  function toggleZoom(event) {
    const rect = viewport.current.getBoundingClientRect();
    changeZoom(zoom > fit ? fit : Math.max(1, fit * 2), { x: event.clientX - rect.left, y: event.clientY - rect.top });
  }

  return <Dialog title={item.title} className="photo-dialog" onClose={onClose}>
    <div className="viewer-heading">
      <h2>{item.title}</h2>
      <span>{item.product} · {photo.width} × {photo.height}</span>
    </div>
    <div ref={viewport} className="photo-viewport" tabIndex={0} data-zoomed={zoom > fit}
      onDoubleClick={toggleZoom} onPointerDown={startDrag} onPointerMove={move}
      onLostPointerCapture={() => { drag.current = null; }} aria-label="原图，双击缩放，放大后可拖动">
      <PreviewImage src={photo.src} alt={photo.alt} draggable={false} priority
        style={{ width: photo.width * zoom, height: photo.height * zoom }} />
    </div>
    <div className="viewer-controls">
      <button aria-label="缩小" disabled={zoom <= fit} onClick={() => changeZoom(zoom / 1.5)}><Minus size={19} /></button>
      <output aria-live="polite">{Math.round(zoom * 100)}%</output>
      <button aria-label="放大" disabled={zoom >= 3} onClick={() => changeZoom(zoom * 1.5)}><Plus size={19} /></button>
      <button onClick={actualSize}>1:1</button>
      <button aria-label="适应窗口" title="适应窗口" onClick={() => changeZoom(fit)}><Maximize size={18} /></button>
      <a href={photo.src} target="_blank" rel="noopener noreferrer">原图文件</a>
    </div>
  </Dialog>;
}

export default function PhotoGallery({ item, home = false, priority = false }) {
  const [open, setOpen] = useState(false);
  const photo = item.images[0];
  return <div className="photo-gallery" data-work={item.id}>
    {home && <WorkHeader item={item} home />}
    <button className="photo-window" aria-label={(home ? "放大原图，" : "查看原图，") + item.title} aria-haspopup="dialog"
      onClick={() => setOpen(true)}>
      <PreviewImage src={galleryImage(item.id)} alt={photo.alt}
        width={photo.width} height={photo.height} srcWidth={Math.min(photo.width, 1440)}
        sizes="(max-width: 730px) 94vw, (max-width: 1500px) 46vw, 694px" priority={priority}
        draggable={false} style={{ objectPosition: item.focalPoint }} />
      {home && <span className="photo-caption">{item.shortTitle ?? item.title}</span>}
      <span className="expand-photo"><Expand size={16} />{home ? "放大原图" : "查看原图"}</span>
    </button>
    {open && <OriginalViewer item={item} onClose={() => setOpen(false)} />}
  </div>;
}
