"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Expand, RotateCcw } from "lucide-react";
import PreviewImage from "./PreviewImage";
import "./panorama-viewer.css";

// Directions use CSS coordinates: right, down, and toward the viewer.
// Each face has a center direction and its horizontal and vertical axes.
const faces = [
  { rotation: "rotateY(0deg)",   axes: [0, 0, -1, 1, 0, 0, 0, 1, 0] },
  { rotation: "rotateY(-90deg)", axes: [1, 0, 0, 0, 0, 1, 0, 1, 0] },
  { rotation: "rotateY(180deg)", axes: [0, 0, 1, -1, 0, 0, 0, 1, 0] },
  { rotation: "rotateY(90deg)",  axes: [-1, 0, 0, 0, 0, -1, 0, 1, 0] },
  { rotation: "rotateX(-90deg)", axes: [0, -1, 0, 1, 0, 0, 0, 0, -1] },
  { rotation: "rotateX(90deg)",  axes: [0, 1, 0, 1, 0, 0, 0, 0, 1] },
];

function drawFace(canvas, source, size, axes) {
  const [cx, cy, cz, ux, uy, uz, vx, vy, vz] = axes;
  const { width, height, data } = source;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d", { alpha: false });
  const pixels = ctx.createImageData(size, size);
  const out = pixels.data;
  let offset = 0;
  for (let row = 0; row < size; row++) {
    const v = (row + .5) * 2 / size - 1;
    for (let col = 0; col < size; col++) {
      const u = (col + .5) * 2 / size - 1;
      const x = cx + u * ux + v * vx;
      const y = cy + u * uy + v * vy;
      const z = cz + u * uz + v * vz;
      const lon = Math.atan2(x, -z);
      const lat = Math.atan2(y, Math.sqrt(x * x + z * z));
      const sx = Math.floor((.5 + lon / (2 * Math.PI)) * width) % width;
      const sy = Math.min(height - 1, Math.floor((.5 + lat / Math.PI) * height));
      const input = (sy * width + sx) * 4;
      out[offset++] = data[input];
      out[offset++] = data[input + 1];
      out[offset++] = data[input + 2];
      out[offset++] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
}

export default function PanoramaViewer({ media, eager = false }) {
  const { src, poster, alt, initialYaw = 0, initialPitch = 0 } = media;
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState("idle");
  const lens = useRef(null);
  const world = useRef(null);
  const toggle = useRef(null);
  const gesture = useRef(null);
  const angles = useRef({ yaw: initialYaw, pitch: initialPitch });
  const stageId = useId();
  const ready = active && status === "ready";

  useEffect(() => {
    if (!active) return;
    const stage = lens.current;
    const cube = world.current;
    const canvases = cube.querySelectorAll("canvas");
    let cancelled = false;
    let frame = 0;
    function resize() {
      // Match the 80-degree horizontal perspective used by the cover image.
      stage.style.setProperty("--pano-lens", Math.max(1, stage.clientWidth / (2 * Math.tan(40 * Math.PI / 180))) + "px");
    }
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      try {
        const size = Math.min(768, Math.ceil(image.naturalWidth / 4));
        const flat = document.createElement("canvas");
        flat.width = Math.min(image.naturalWidth, 4096);
        flat.height = Math.round(flat.width * image.naturalHeight / image.naturalWidth);
        const ctx = flat.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(image, 0, 0, flat.width, flat.height);
        const source = ctx.getImageData(0, 0, flat.width, flat.height);
        flat.width = flat.height = 0;
        let face = 0;
        function drawNext() {
          if (cancelled) return;
          try {
            drawFace(canvases[face], source, size, faces[face].axes);
            if (++face < faces.length) frame = requestAnimationFrame(drawNext);
            else {
              setStatus("ready");
              if (document.activeElement === toggle.current) stage.focus({ preventScroll: true });
            }
          } catch { setStatus("failed"); }
        }
        frame = requestAnimationFrame(drawNext);
      } catch { setStatus("failed"); }
    };
    image.onerror = () => setStatus("failed");
    image.src = src;
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      image.onload = image.onerror = null;
      gesture.current = null;
    };
  }, [active, src]);

  function look(yaw, pitch) {
    angles.current = { yaw: yaw % 360, pitch: Math.max(-89, Math.min(89, pitch)) };
    world.current?.style.setProperty("--pano-yaw", angles.current.yaw + "deg");
    world.current?.style.setProperty("--pano-pitch", angles.current.pitch + "deg");
  }
  function step(yaw, pitch) {
    look(angles.current.yaw + yaw, angles.current.pitch + pitch);
  }
  function toggleView() {
    angles.current = { yaw: initialYaw, pitch: initialPitch };
    setStatus(active ? "idle" : "loading");
    setActive(!active);
    if (active) toggle.current.focus({ preventScroll: true });
  }
  function onKey(event) {
    if (!ready || event.altKey || event.metaKey || event.ctrlKey) return;
    const directions = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 15], ArrowDown: [0, -15] };
    if (event.key === "Home") look(initialYaw, initialPitch);
    else if (directions[event.key]) step(...directions[event.key]);
    else return;
    event.preventDefault();
  }
  function start(event) {
    if (!ready || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }
  function move(event) {
    const previous = gesture.current;
    if (!previous || previous.id !== event.pointerId) return;
    const speed = 72 / event.currentTarget.clientHeight;
    step((previous.x - event.clientX) * speed, (event.clientY - previous.y) * speed);
    previous.x = event.clientX;
    previous.y = event.clientY;
  }

  return <div className="panorama" onKeyDown={event => {
    if (active && event.key === "Escape") toggleView();
  }}>
    <div id={stageId} className="panorama-stage" ref={lens} data-ready={ready || undefined}
      tabIndex={active ? 0 : -1} role="group" aria-label={alt} aria-describedby={active ? stageId + "-hint" : undefined}
      onKeyDown={onKey} onPointerDown={start} onPointerMove={move}
      onLostPointerCapture={() => { gesture.current = null; }}>
      <PreviewImage className="panorama-poster" src={poster} alt={alt} priority={eager} draggable={false} hidden={ready} />
      {active && <div ref={world} className="panorama-world" aria-hidden="true"
        style={{ "--pano-yaw": initialYaw + "deg", "--pano-pitch": initialPitch + "deg" }}>
        {faces.map(face => <canvas key={face.rotation} style={{ transform: face.rotation + " translateZ(-255.8px)" }} />)}
      </div>}
    </div>
    <div className="panorama-controls">
      <button type="button" ref={toggle} aria-expanded={active} aria-controls={stageId} onClick={toggleView}>
        <Expand size={16} aria-hidden="true" />{active ? "返回静图" : "进入 360° 全景"}
      </button>
      {ready && <>
        <button type="button" onClick={() => step(-30, 0)} aria-label="向左转"><ArrowLeft size={16} /></button>
        <button type="button" onClick={() => step(30, 0)} aria-label="向右转"><ArrowRight size={16} /></button>
        <button type="button" onClick={() => step(0, 20)} aria-label="向上看"><ArrowUp size={16} /></button>
        <button type="button" onClick={() => step(0, -20)} aria-label="向下看"><ArrowDown size={16} /></button>
        <button type="button" onClick={() => look(initialYaw, initialPitch)} aria-label="回到初始视角"><RotateCcw size={16} /></button>
      </>}
    </div>
    {active && <p className="panorama-hint" id={stageId + "-hint"} role="status">
      {status === "loading" && "全景载入中…"}
      {ready && "拖动画面或用方向键环顾。"}
      {status === "failed" && <>全景暂时无法显示。<a href={src} target="_blank" rel="noopener noreferrer">查看展开图</a></>}
    </p>}
  </div>;
}
