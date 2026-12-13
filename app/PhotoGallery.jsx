"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Aperture, ChevronLeft, ChevronRight, Expand, Link2, Maximize, Minus, Plus, ScanEye, X } from "lucide-react";
import "./photo-gallery.css";

export function Dialog({ title, children, onClose, className }) {
  const dialog = useRef(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return <dialog ref={dialog} className={className} aria-label={title}
    onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="dialog-content">
      {children}
      <button type="button" className="round-control close-dialog" aria-label="关闭" onClick={onClose} autoFocus>
        <X size={22} />
      </button>
    </div>
  </dialog>;
}

export function SelectionNotes() {
  const [open, setOpen] = useState(false);
  return <>
    <button className="selection-notes" onClick={() => setOpen(true)} aria-haspopup="dialog">
      <ScanEye size={19} strokeWidth={1.8} />收录标准
    </button>
    {open && <Dialog className="notes-dialog" title="收录标准" onClose={() => setOpen(false)}>
      <h2>收录标准</h2>
      <h3>游戏与网页</h3>
      <p>实际进入关卡或操作原作。检查输入能否改变结果、能否重复体验，并核对 AI、作者和素材各自参与了什么。</p>
      <h3>声音</h3>
      <p>在同一位置切换版本，听旋律、人声与背景的变化。完整歌曲还要跨段试听，检查人声和混音是否连贯。</p>
      <h3>图像与视频</h3>
      <p>只看实拍感。把它放进一组真实照片或录像里，画面会让你起疑吗？</p>
      <h3>静态照片</h3>
      <p>先看整幅，再放大到原始像素。留意人物的视线、手与物品的接触、路人的动作，以及反射和阴影。</p>
      <h3>连续镜头</h3>
      <p>看人物转身、物体被遮住又出现时，形状、位置和光线能否接得上。暂停检查动作发生的那一刻。</p>
      <h3>编辑与修复</h3>
      <p>把实拍原片与处理结果放在一起。模型补出的纹理和色彩可能与当时的现场有出入。</p>
      <p className="notes-credit">每件作品都能在专题页查看出处。外部互动作品在点击体验后加载。</p>
    </Dialog>}
  </>;
}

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
      <img src={photo.src} alt={photo.alt} draggable={false}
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

export default function PhotoGallery({ photos }) {
  const [index, setIndex] = useState(0);
  const [preview, setPreview] = useState(false);
  const gesture = useRef(null);
  const selected = photos[index];
  if (!selected) return null;
  const photo = selected.images[0];

  function step(offset) {
    setIndex(previous => (previous + offset + photos.length) % photos.length);
  }

  function navigate(event) {
    if (preview || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  }

  function finishGesture(event) {
    if (event.pointerId !== gesture.current?.id) return;
    const dx = event.clientX - gesture.current.x;
    const dy = event.clientY - gesture.current.y;
    gesture.current = null;
    if (Math.hypot(dx, dy) < 8) setPreview(true);
    else if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }

  return <section className="photo-gallery" aria-label="精选生成图" aria-roledescription="轮播" onKeyDown={navigate}>
    <div className="photo-window" onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return;
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
    }} onPointerUp={finishGesture} onPointerCancel={() => { gesture.current = null; }}>
      <img key={selected.id} src={photo.src} alt={photo.alt} width={photo.width} height={photo.height}
        draggable={false} fetchPriority="high" style={{ objectPosition: selected.focalPoint }} />
    </div>
    <div className="gallery-caption">
      <div aria-live="polite" aria-atomic="true">
        <p className="photo-kind">{selected.role}</p>
        <h2>{selected.shortTitle ?? selected.title}</h2>
        <p className="photo-data">
          <Aperture size={17} aria-hidden="true" />{selected.product.replace("生图模型 · ", "")}
          <span>{photo.width} × {photo.height}</span>
        </p>
      </div>
      <div className="gallery-actions">
        <button className="view-photo" onClick={() => setPreview(true)} aria-haspopup="dialog">
          <Expand size={17} />查看原图
        </button>
        <a className="photo-source" href={selected.source.url} target="_blank" rel="noopener noreferrer"
          title={selected.source.label}><Link2 size={18} />作品出处</a>
      </div>
    </div>
    {photos.length > 1 && <div className="filmstrip" role="group" aria-label="切换作品">
      <button className="round-control" aria-label="上一张" onClick={() => step(-1)}><ChevronLeft size={21} /></button>
      {photos.map((item, i) => <button key={item.id} className="photo-thumbnail"
        onClick={() => setIndex(i)} aria-pressed={i === index} aria-label={item.title}>
        <img src={item.images[0].src} alt="" width={88} height={56} fetchPriority="low" />
      </button>)}
      <button className="round-control" aria-label="下一张" onClick={() => step(1)}><ChevronRight size={21} /></button>
    </div>}
    {preview && <OriginalViewer item={selected} onClose={() => setPreview(false)} />}
  </section>;
}
