"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { pauseOtherMedia } from "./media-playback";
import { WorkHeader } from "./WorkLabel";
import PreviewImage from "./PreviewImage";
import FrameControls from "./FrameControls";
import "./case-video.css";

export default function CaseVideo({ item, inspect = false, preview = false, featured = false, priority = false }) {
  const { src, poster, label, duration, frameRate, aspect, cues, silent } = item.video;
  const highlight = featured ? cues?.find(cue => cue.featured) : null;
  const length = Math.round(duration) + " 秒";
  const video = useRef(null);
  const trigger = useRef(null);
  const interactive = useRef(false);
  const pendingSeek = useRef(null);
  const [started, setStarted] = useState(false);
  const [state, setState] = useState("poster");
  const [speed, setSpeed] = useState(1);
  const [time, setTime] = useState(0);

  // One silent pass in view. The same element handles explicit playback, seeking
  // and native full-screen controls, so there is no second request for a teaser.
  useEffect(() => {
    const player = video.current;
    if (!preview || !window.IntersectionObserver || navigator.connection?.saveData) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    let attempted = false;
    function updatePreview() {
      if (interactive.current) return;
      if (document.hidden || !inView || reduced.matches || document.querySelector("dialog[open]")) {
        player.pause();
        return;
      }
      if (attempted || [...document.querySelectorAll("audio,video")].some(el => !el.paused)) return;
      attempted = true;
      player.muted = true;
      player.src = src;
      player.play().catch(() => { /* The poster and play control remain available. */ });
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .55;
      updatePreview();
    }, { threshold: .55 });
    observer.observe(player);
    document.addEventListener("visibilitychange", updatePreview);
    reduced.addEventListener("change", updatePreview);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updatePreview);
      reduced.removeEventListener("change", updatePreview);
      player.pause();
    };
  }, [src, preview]);

  useEffect(() => {
    const player = video.current;
    if (!inspect || !player.requestVideoFrameCallback) return;
    // Native timeupdate events can be a quarter of a second apart.
    let id = player.requestVideoFrameCallback(update);
    function update(_, { mediaTime }) {
      if (!player.seeking) setTime(mediaTime);
      id = player.requestVideoFrameCallback(update);
    }
    return () => player.cancelVideoFrameCallback(id);
  }, [inspect]);

  useEffect(() => {
    if (state !== "loading") return;
    const timeout = setTimeout(() => {
      video.current.pause();
      setState("failed");
    }, 15000);
    return () => clearTimeout(timeout);
  }, [state]);

  function prepare() {
    const player = video.current;
    pauseOtherMedia(player);
    player.preload = "auto";
    if (!interactive.current) player.muted = Boolean(silent);
    interactive.current = true;
    setStarted(true);
    if (!player.hasAttribute("src") || player.error || state === "failed") player.src = src;
    player.playbackRate = speed;
    return player;
  }

  function play(at = 0) {
    const player = prepare();
    setState("loading");
    pendingSeek.current = player.readyState ? null : at;
    player.currentTime = at;
    player.focus({ preventScroll: true });
    player.play().then(() => setState("ready")).catch(error => {
      setState(error.name === "AbortError" || error.name === "NotAllowedError" ? "ready" : "failed");
    });
  }

  function finishFeature(event) {
    if (!featured) return;
    const restoreFocus = event.currentTarget === document.activeElement;
    setStarted(false);
    setState("poster");
    if (restoreFocus) requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }

  function togglePreview() {
    const player = video.current;
    if (player.paused) {
      pauseOtherMedia(player);
      player.muted = true;
      player.play().catch(() => setState("poster"));
    } else {
      player.pause();
    }
  }

  function seek(seconds) {
    const player = prepare();
    player.pause();
    setTime(seconds);
    if (player.readyState) {
      player.currentTime = seconds;
      setState("ready");
    } else {
      pendingSeek.current = seconds;
      setState("loading");
      player.load();
    }
  }

  const failed = state === "failed";
  const cover = !started || failed;
  return <div className={featured ? "case-video featured-video" : "case-video"} data-work={item.id}>
    {inspect && <div className="compare-toolbar">
      <div className="mode-switch" role="group" aria-label="播放速度">
        {[1, 0.5].map(rate => <button key={rate} aria-pressed={speed === rate}
          onClick={() => { setSpeed(rate); video.current.playbackRate = rate; }}>{rate === 1 ? "原速" : "半速"}</button>)}
      </div>
      <FrameControls label={item.title} time={cover ? null : time} duration={duration} frameRate={frameRate} seek={seek} />
    </div>}
    <div className="case-video-frame" style={{ aspectRatio: aspect }}>
      {featured && cover && <WorkHeader item={item} home text={item.product.split(" · ").at(-1)} />}
      <video ref={video} aria-label={label} aria-hidden={cover} tabIndex={cover ? -1 : 0}
        controls={!cover} playsInline poster={featured ? undefined : poster} preload="none"
        onPlay={event => { if (interactive.current) pauseOtherMedia(event.currentTarget); }}
        onPlaying={() => setState(interactive.current ? "ready" : "preview")}
        onPause={event => {
          if (!interactive.current && !event.currentTarget.ended) setState("paused");
        }}
        onEnded={finishFeature}
        onTimeUpdate={event => {
          if (inspect && !event.currentTarget.requestVideoFrameCallback) setTime(event.currentTarget.currentTime);
        }}
        onSeeked={event => {
          if (inspect) setTime(event.currentTarget.currentTime);
          if (interactive.current) setState("ready");
        }}
        onLoadedMetadata={event => {
          if (interactive.current) event.currentTarget.playbackRate = speed;
          if (pendingSeek.current !== null) {
            event.currentTarget.currentTime = pendingSeek.current;
            pendingSeek.current = null;
          }
        }}
        onError={() => { setState(interactive.current ? "failed" : "poster"); }} />
      {featured && cover && state !== "preview" && state !== "paused" && <PreviewImage className="clip-poster" src={poster} priority={priority || preview} alt="" />}
      {cover && <button ref={trigger} className="case-video-trigger" onClick={() => play()}
        aria-label={(failed ? "重试播放" : "播放") + "，" + item.title + "，" + length}>
        {featured && <span className="clip-title">
          <strong>{item.title}</strong>
          <span>{item.tagline}</span>
        </span>}
        <span className="case-video-play">
          {failed ? <RotateCcw size={22} /> : <Play size={22} fill="currentColor" />}
          {featured && <span><span className="clip-play-text">{failed ? "重试" : "播放原片"} · </span>{length}</span>}
        </span>
        {!featured && <span className="case-video-duration">{silent ? "无声" : "有声"} · {length}</span>}
      </button>}
      {cover && highlight && <button className="clip-highlight" onClick={() => play(highlight.at)}
        aria-label={"从第 " + highlight.at + " 秒播放，" + highlight.label}>
        <SkipForward size={15} />{Math.floor(highlight.at / 60)}:{String(highlight.at % 60).padStart(2, "0")} {highlight.label}
      </button>}
      {cover && (state === "preview" || state === "paused") &&
        <button className="stop-preview" onClick={togglePreview}
          aria-label={state === "paused" ? "继续静音预览" : "暂停静音预览"}>
          {state === "paused" ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
          {state === "paused" ? "继续预览" : "静音预览"}
        </button>}
      {state === "loading" && <span role="status" className="case-video-pending">正在加载…</span>}
    </div>
    {!featured && cues && <div className="video-cues" role="group" aria-label={item.title + "，跳到片段"}>
      {cues.map(({ at, label }) => <button key={at} onClick={() => play(at)}>
        <Play size={13} fill="currentColor" />{Math.floor(at / 60)}:{String(at % 60).padStart(2, "0")} {label}
      </button>)}
    </div>}
    {failed && <p className="media-error" role="status">视频加载失败，请重试或
      <a href={item.source.url} target="_blank" rel="noopener noreferrer">查看原片</a>。</p>}
  </div>;
}
