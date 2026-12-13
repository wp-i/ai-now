"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { pauseOtherMedia, registerPendingMediaLoad } from "./media-playback";
import { ComparisonStage } from "./ImageComparison";

// Each half of the 1920 × 528 source contains a 752 × 528 frame with black side bars.
const frames = {
  width: 752, height: 528, label: "长桌旁的人群",
  beforeLabel: "实拍原片", afterLabel: "AI 修复",
};

function drawPair(source, before, after) {
  const { width, height } = frames;
  before.getContext("2d").drawImage(source, 100, 0, width, height, 0, 0, width, height);
  after.getContext("2d").drawImage(source, 1060, 0, width, height, 0, 0, width, height);
}

export default function FilmComparison({ media, inspect = false }) {
  const video = useRef(null);
  const before = useRef(null);
  const after = useRef(null);
  const pendingSeek = useRef(null);
  const [status, setStatus] = useState("idle");
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(media.duration);
  const [request, setRequest] = useState(0);
  const [sideBySide, setSideBySide] = useState(false);
  const lastFrame = Math.round(duration * media.frameRate) - 1;
  const frameIndex = Math.min(Math.floor(time * media.frameRate), lastFrame);

  useEffect(() => {
    const player = video.current;
    const poster = new Image();
    poster.onload = () => {
      if (player.readyState < 2) drawPair(poster, before.current, after.current);
    };
    poster.src = media.poster;
    return () => { poster.onload = null; };
  }, [media.poster]);

  useEffect(() => {
    if (!request) return;
    const player = video.current;
    const controller = new AbortController();
    registerPendingMediaLoad(player, controller);
    const timeout = setTimeout(() => controller.abort("timeout"), 15000);
    let objectUrl;
    let disposed = false;
    async function load() {
      try {
        // The asset host serves complete files. A local blob keeps every frame seekable.
        const response = await fetch(media.src, { signal: controller.signal });
        if (!response.ok) throw new Error("Could not load comparison");
        const blob = await response.blob();
        if (disposed) return;
        controller.signal.throwIfAborted();
        objectUrl = URL.createObjectURL(blob);
        player.src = objectUrl;
        if (pendingSeek.current === null) await player.play();
      } catch (error) {
        if (disposed) return;
        if (controller.signal.aborted && controller.signal.reason !== "timeout") setStatus("idle");
        else setStatus(error.name === "NotAllowedError" ? "paused" : "failed");
      } finally {
        clearTimeout(timeout);
      }
    }
    load();
    return () => {
      disposed = true;
      clearTimeout(timeout);
      controller.abort();
      player.pause();
      player.removeAttribute("src");
      player.load();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [request, media.src]);

  function paint() {
    const player = video.current;
    if (!player || player.readyState < 2 || player.seeking) return;
    drawPair(player, before.current, after.current);
    setTime(player.currentTime);
  }

  useEffect(() => {
    if (status !== "playing") return;
    const player = video.current;
    let frame;
    function render() {
      paint();
      frame = player.requestVideoFrameCallback
        ? player.requestVideoFrameCallback(render)
        : requestAnimationFrame(render);
    }
    render();
    return () => {
      if (player.cancelVideoFrameCallback) player.cancelVideoFrameCallback(frame);
      else cancelAnimationFrame(frame);
    };
  }, [status]);

  function requestVideo(startAt = null) {
    pendingSeek.current = startAt;
    setStatus("loading");
    setRequest(value => value + 1);
  }

  function seek(seconds) {
    setTime(seconds);
    if (status === "idle" || status === "failed") {
      requestVideo(seconds);
    } else if (status === "loading" && !video.current.readyState) {
      pendingSeek.current = seconds;
    } else {
      video.current.pause();
      setStatus("paused");
      video.current.currentTime = seconds;
    }
  }

  function stepFrame(delta) {
    // Seek into the middle of a frame to avoid rounding to its neighbour.
    seek((frameIndex + delta + 0.5) / media.frameRate);
  }

  function ready(event) {
    const player = event.currentTarget;
    setDuration(player.duration);
    if (pendingSeek.current !== null) {
      player.pause();
      player.currentTime = pendingSeek.current;
      pendingSeek.current = null;
      setStatus("paused");
    }
  }

  function toggle() {
    const player = video.current;
    if (status === "idle" || status === "failed") {
      pauseOtherMedia(player);
      requestVideo();
    } else if (player.paused) {
      player.play().catch(() => setStatus("failed"));
    } else {
      player.pause();
    }
  }

  const label = { idle: "播放", loading: "加载中", playing: "暂停", paused: "继续播放", ended: "重播", failed: "重试" }[status];
  return <div className={inspect ? "motion-compare film-inspector" : "motion-compare"}>
    {inspect && <div className="film-tools">
      <div role="group" aria-label="对照方式">
        <button aria-pressed={!sideBySide} onClick={() => setSideBySide(false)}>滑动</button>
        <button aria-pressed={sideBySide} onClick={() => setSideBySide(true)}>并排</button>
      </div>
      <div role="group" aria-label="逐帧查看">
        <button disabled={frameIndex === 0} onClick={() => stepFrame(-1)}>上一帧</button>
        <span>{frameIndex + 1} / {lastFrame + 1}</span>
        <button disabled={frameIndex === lastFrame} onClick={() => stepFrame(1)}>下一帧</button>
      </div>
    </div>}
    {sideBySide && <div className="restoration-film-labels"><span>实拍原片</span><span>AI 修复</span></div>}
    <div className="film-split" hidden={sideBySide}>
      <ComparisonStage media={frames}>
        <canvas ref={before} width={frames.width} height={frames.height} aria-label={media.label} />
        <canvas ref={after} className="comparison-after" width={frames.width} height={frames.height} aria-hidden="true" />
      </ComparisonStage>
    </div>
    <video ref={video} hidden={!sideBySide} poster={inspect ? media.poster : undefined} aria-label={media.label}
      muted playsInline preload="auto" onLoadedMetadata={ready}
      onLoadedData={paint} onSeeked={paint} onPlaying={event => { pauseOtherMedia(event.currentTarget); setStatus("playing"); }}
      onPause={() => { paint(); setStatus(current => current === "playing" ? "paused" : current); }}
      onEnded={() => setStatus("ended")} onError={() => setStatus("failed")} />
    <div className="compare-playback">
      <button onClick={toggle} disabled={status === "loading"} aria-label={label + "视频对照"}>
        {status === "playing" ? <Pause size={17} fill="currentColor" /> :
          status === "ended" || status === "failed" ? <RotateCcw size={17} /> : <Play size={17} fill="currentColor" />}
      </button>
      {status === "failed" ? <>
        <span role="status">播放失败，请重试</span>
        <a href={media.src} download>下载对照视频</a>
      </> : <>
        <input type="range" aria-label="视频进度" min={0} max={duration} step="any" value={time} onChange={event => seek(event.target.valueAsNumber)} />
        <span>{status === "loading" ? label : time.toFixed(1) + " / " + duration.toFixed(1) + " s"}</span>
      </>}
    </div>
    {inspect && <a className="film-source" href={media.src} target="_blank" rel="noopener noreferrer">打开完整对照视频</a>}
  </div>;
}
