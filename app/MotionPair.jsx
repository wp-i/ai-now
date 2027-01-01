"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { pauseOtherMedia } from "./media-playback";
import "./motion-pair.css";

// Keep both takes on the original clock. Pausing on a cue never plays either
// sample, and neither video makes a media request until the first interaction.
export default function MotionPair({ demo, source }) {
  const { clips, duration, cues } = demo.pair;
  const players = useRef([]);
  const request = useRef(null);
  const [mode, setMode] = useState("idle");
  const [time, setTime] = useState(0);
  const [rate, setRate] = useState(1);
  const running = mode === "playing";
  const busy = mode === "loading";

  function stop(next = "paused") {
    request.current = null;
    for (const v of players.current) v.pause();
    setMode(next);
  }

  function prepare(at) {
    const seq = Symbol();
    request.current = seq;
    pauseOtherMedia();
    setTime(at);
    setMode("loading");
    for (const [i, v] of players.current.entries()) {
      v.preload = "auto";
      if (!v.hasAttribute("src") || v.error) v.src = clips[i].src;
      v.playbackRate = rate;
      v.currentTime = at;
    }
    return seq;
  }

  function freeze(at) {
    const seq = prepare(at);
    // A seek to the current position can complete without a seeked event.
    function check() {
      if (request.current !== seq) return;
      if (players.current.every(v => !v.seeking && v.readyState >= 2)) setMode("paused");
      else requestAnimationFrame(check);
    }
    check();
  }

  async function play() {
    const seq = prepare(time >= duration - .01 ? 0 : time);
    try {
      await Promise.all(players.current.map(v => v.play()));
      if (seq !== request.current) return;
      const [a, b] = players.current;
      // The slower network request must not give one model a head start.
      if (Math.abs(a.currentTime - b.currentTime) > .08) {
        a.currentTime = b.currentTime = Math.min(a.currentTime, b.currentTime);
      }
      setMode("playing");
    } catch (error) {
      if (seq === request.current) stop(error.name === "AbortError" ? "paused" : "failed");
    }
  }

  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => stop("failed"), 20000);
    return () => clearTimeout(timer);
  }, [busy]);

  useEffect(() => {
    if (!running) return;
    const [a, b] = players.current;
    let frame;
    function tick() {
      const now = Math.min(a.currentTime, b.currentTime);
      if (a.ended || b.ended || now >= duration - .01) {
        setTime(duration);
        stop();
        return;
      }
      if (a.paused || b.paused || document.hidden) return stop();
      if (!a.seeking && !b.seeking && Math.abs(a.currentTime - b.currentTime) > .1) {
        const ahead = a.currentTime > b.currentTime ? a : b;
        ahead.currentTime = now;
      }
      setTime(now);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, duration]);

  useEffect(() => {
    const elements = players.current.slice();
    const disclosure = elements[0]?.closest("details");
    function hide() {
      if (request.current && (document.hidden || (disclosure && !disclosure.open))) stop();
    }
    document.addEventListener("visibilitychange", hide);
    disclosure?.addEventListener("toggle", hide);
    return () => {
      request.current = null;
      document.removeEventListener("visibilitychange", hide);
      disclosure?.removeEventListener("toggle", hide);
      elements.forEach(v => v.pause());
    };
  }, []);

  useEffect(() => {
    players.current.forEach(video => { video.playbackRate = rate; });
  }, [rate]);

  const verb = running ? "暂停对照" : busy ? "取消加载" :
    mode === "failed" ? "重新加载" : time >= duration ? "重新播放" : "同步播放";
  const Icon = running || busy ? Pause : mode === "failed" || time >= duration ? RotateCcw : Play;
  return <div className="motion-pair" role="group" aria-label={demo.title + "，双片对照"}>
    <button type="button" className="takes" aria-label={verb + "两段样片"}
      onClick={running || busy ? () => stop() : play}>
      {clips.map((clip, i) => <span className="take" key={clip.src}>
        <video muted playsInline preload="none" poster={clip.poster} aria-hidden="true"
          ref={node => { players.current[i] = node; }} onError={() => stop("failed")} />
        <span>{clip.label}</span>
      </span>)}
      {mode === "idle" && <span className="take-play"><Play size={21} fill="currentColor" /></span>}
    </button>
    <div className="pair-controls">
      <button type="button" className="pair-play" onClick={running || busy ? () => stop() : play}>
        <Icon size={15} fill="currentColor" />{verb}
      </button>
      <input type="range" aria-label="两段样片的播放位置" aria-valuetext={time.toFixed(1) + " 秒"}
        min="0" max={duration} step=".1" value={time.toFixed(1)} onChange={e => freeze(e.target.valueAsNumber)} />
      <span className="pair-time">{time.toFixed(1)} / {duration} 秒</span>
      <button type="button" aria-pressed={rate === .5} onClick={() => setRate(rate === 1 ? .5 : 1)}>半速</button>
    </div>
    <div className="pair-stops">
      <span>定格对照</span>
      {cues.map(cue => <button key={cue.at} type="button" onClick={() => freeze(cue.at)}
        aria-pressed={mode === "paused" && Math.abs(time - cue.at) < .05}>
        {cue.at} 秒 · {cue.label}</button>)}
    </div>
    {busy && <p role="status">正在加载两段样片…</p>}
    {mode === "failed" && <p className="media-error" role="status">样片未能同时载入。请重试或
      <a href={source.url} target="_blank" rel="noopener noreferrer">查看原片</a>。</p>}
  </div>;
}
