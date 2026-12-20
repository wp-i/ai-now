"use client";

import { useEffect, useRef, useState } from "react";
import { Expand, Maximize, Minus, Plus } from "lucide-react";
import { Dialog } from "./WorkActions";
import { topicPath } from "../content/output-topics";
import PreviewImage from "./PreviewImage";
import { galleryImage, thumbnail } from "../lib/preview-assets";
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
  function changeZoom(next, point) {
    const area = viewport.current;
    const x = point?.x ?? area.clientWidth / 2;
    const y = point?.y ?? area.clientHeight / 2;
    const centerX = (area.scrollLeft + x - Math.max(0, (area.clientWidth - photo.width * zoom) / 2)) / zoom;
    const centerY = (area.scrollTop + y - Math.max(0, (area.clientHeight - photo.height * zoom) / 2)) / zoom;
    const target = Math.min(3, Math.max(fit, next));
    setScale(target === fit ? null : target);
    requestAnimationFrame(() => area.scrollTo(centerX * target - x, centerY * target - y));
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
      <button onClick={() => changeZoom(1)}>1:1</button>
      <button aria-label="适应窗口" title="适应窗口" onClick={() => changeZoom(fit)}><Maximize size={18} /></button>
      <a href={photo.src} target="_blank" rel="noopener noreferrer">原图文件</a>
    </div>
  </Dialog>;
}

export default function PhotoGallery({ photos, home = false, priority = false }) {
  const [index, setIndex] = useState(0);
  const [preview, setPreview] = useState(false);
  const gesture = useRef(null);
  const suppressClick = useRef(false);
  const thumbnails = useRef([]);
  const selected = photos[index];
  const photo = selected.images[0];
  const many = photos.length > 1;

  function step(offset) {
    const next = (index + offset + photos.length) % photos.length;
    setIndex(next);
    if (thumbnails.current.includes(document.activeElement)) thumbnails.current[next].focus({ preventScroll: true });
  }

  function navigate(event) {
    if (preview || !many || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  }

  function finishGesture(event) {
    if (event.pointerId !== gesture.current?.id) return;
    const dx = event.clientX - gesture.current.x;
    const dy = event.clientY - gesture.current.y;
    gesture.current = null;
    suppressClick.current = Math.hypot(dx, dy) >= 8;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }

  return <div className="photo-gallery" onKeyDown={navigate}>
    <button className="photo-window" aria-label={"查看原图，" + selected.title} aria-haspopup="dialog"
      onClick={event => { if (!suppressClick.current || event.detail === 0) setPreview(true); }}
      onPointerDown={event => {
        suppressClick.current = false;
        if (!many || !event.isPrimary || event.button !== 0) return;
        gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }} onPointerUp={finishGesture} onPointerCancel={() => { gesture.current = null; }}>
      <PreviewImage key={selected.id} src={galleryImage(selected.id)} alt={photo.alt}
        width={photo.width} height={photo.height} srcWidth={Math.min(photo.width, 1440)}
        sizes="(max-width: 730px) 94vw, (max-width: 1500px) 46vw, 694px" priority={priority}
        draggable={false} style={{ objectPosition: selected.focalPoint }} />
      <span className="expand-photo"><Expand size={16} />查看原图</span>
    </button>
    {many && <div className="filmstrip" role="group" aria-label="切换生成图像">
      {photos.map((item, i) => <button key={item.id} ref={node => { thumbnails.current[i] = node; }}
        onClick={() => setIndex(i)} aria-pressed={i === index} aria-label={item.title} title={item.title}>
        <PreviewImage src={thumbnail(galleryImage(item.id))} alt="" width={84} height={54} />
      </button>)}
    </div>}
    {home && <div className="home-caption" aria-live="polite" aria-atomic="true">
      <h3><a href={topicPath(selected.topic) + "#" + selected.id}>{selected.shortTitle ?? selected.title}</a></h3>
      <span>{selected.product.replace("生图模型 · ", "")} · {photo.width} × {photo.height}</span>
    </div>}
    {preview && <OriginalViewer item={selected} onClose={() => setPreview(false)} />}
  </div>;
}
