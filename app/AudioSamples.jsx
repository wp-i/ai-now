"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, X } from "lucide-react";
import { pauseOtherMedia, registerPendingMediaLoad } from "./media-playback";

function timeLabel(seconds) {
  const wholeSeconds = Math.floor(seconds);
  return Math.floor(wholeSeconds / 60) + ":" + String(wholeSeconds % 60).padStart(2, "0");
}

export function WaveformTrack({ track, alternatives, cues, title, onPlayback }) {
  const player = useRef(null);
  const files = useRef(new Map());
  const request = useRef(null);
  const offset = useRef(0);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState("idle");
  const [time, setTime] = useState(0);
  const selected = alternatives?.[index] ?? track;
  const duration = selected.duration;
  const totalTime = timeLabel(Math.round(duration));
  const playing = status === "playing";
  const busy = status === "loading";
  const label = title ? title + "，" + selected.label : selected.label;

  useEffect(() => {
    const cache = files.current;
    return () => {
      request.current?.abort();
      for (const url of cache.values()) URL.revokeObjectURL(url);
      cache.clear();
    };
  }, []);

  function moveTo(seconds) {
    offset.current = seconds;
    setTime(seconds);
  }

  async function play(sample = selected) {
    const audio = player.current;
    request.current?.abort();
    pauseOtherMedia(audio);
    const controller = new AbortController();
    request.current = controller;
    registerPendingMediaLoad(audio, controller);
    audio.pause();
    setStatus("loading");
    const timeout = setTimeout(() => controller.abort("timeout"), 15000);
    try {
      let url = sample.src;
      if (alternatives || sample.loadForSeeking) {
        // The public host can return the whole file for a range request. Cache it once for seeking.
        if (!files.current.has(url)) {
          const response = await fetch(url, { signal: controller.signal });
          if (!response.ok) throw new Error("Audio unavailable");
          const blob = await response.blob();
          controller.signal.throwIfAborted();
          files.current.set(url, URL.createObjectURL(blob));
        }
        url = files.current.get(url);
      }
      controller.signal.throwIfAborted();
      if (audio.getAttribute("src") !== url || audio.error) audio.src = url;
      if (offset.current >= sample.duration - 0.01) moveTo(0);
      audio.currentTime = offset.current;
      await audio.play();
    } catch {
      if (request.current === controller && player.current) {
        onPlayback?.(false);
        setStatus(controller.signal.aborted && controller.signal.reason !== "timeout" ? "idle" : "failed");
      }
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) request.current = null;
    }
  }

  function toggle() {
    if (!playing && !busy) return play();
    request.current?.abort();
    player.current.pause();
    setStatus("idle");
    onPlayback?.(false);
  }

  function choose(next) {
    if (index === next) return;
    const audio = player.current;
    if (!audio.paused) moveTo(audio.currentTime);
    setIndex(next);
    if (playing || busy || !audio.paused) play(alternatives[next]);
    else {
      audio.removeAttribute("src");
      audio.load();
      setStatus("idle");
    }
  }

  function seek(seconds) {
    moveTo(seconds);
    if (player.current.readyState) player.current.currentTime = seconds;
  }

  return <div className="waveform-track">
    <audio ref={player} aria-label={label} preload="none"
      onPlaying={event => {
        if (event.currentTarget.paused) return;
        setStatus("playing");
        onPlayback?.(true);
      }}
      onPause={event => {
        if (!event.currentTarget.paused) return;
        setStatus(state => state === "playing" ? "idle" : state);
        onPlayback?.(false);
      }}
      onTimeUpdate={event => {
        if (!event.currentTarget.paused && !event.currentTarget.seeking) moveTo(event.currentTarget.currentTime);
      }}
      onEnded={() => { moveTo(0); setStatus("idle"); onPlayback?.(false); }}
      onError={event => { if (event.currentTarget.error) { setStatus("failed"); onPlayback?.(false); } }} />
    {alternatives ? <div role="group" aria-label={title + "版本"} className="sound-variants">
      {alternatives.map((sample, i) => <button key={sample.src} aria-pressed={i === index} onClick={() => choose(i)}>
        {sample.label}
      </button>)}
    </div> : <span className="track-label">{selected.label}</span>}
    <button type="button" className="sound-play" aria-busy={busy}
      aria-label={(busy ? "取消加载 " : playing ? "暂停 " : status === "failed" ? "重试 " : "播放 ") + label}
      onClick={toggle}>
      {busy ? <X size={18} /> : playing ? <Pause size={18} fill="currentColor" /> :
        status === "failed" ? <RotateCcw size={18} /> : <Play size={18} fill="currentColor" />}
    </button>
    <div className="track-timeline">
      <div className="track-waveform" aria-hidden="true">
        {selected.peaks.map((peak, i) => <span key={i} style={{ height: peak + "%" }}
          data-played={i / selected.peaks.length < time / duration} />)}
      </div>
      <input className="track-seek" type="range" min={0} max={duration} step={0.01} aria-label={label + "的播放进度"}
        aria-valuetext={timeLabel(time) + " / " + totalTime} value={Math.min(time, duration)}
        onChange={event => seek(event.currentTarget.valueAsNumber)} />
    </div>
    <span className="track-time" aria-hidden="true">{busy ? "加载中" : timeLabel(time) + " / " + totalTime}</span>
    {status === "failed" && <p className="track-error" role="status">音频加载失败，点播放键重试</p>}
    {cues && <div className="sound-cues">
      {cues.map(cue => <button key={cue.at} onClick={() => {
        seek(cue.at);
        if (!playing && !busy) play();
      }}>{timeLabel(cue.at)} {cue.label}</button>)}
    </div>}
  </div>;
}
