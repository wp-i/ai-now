"use client";

export default function FrameControls({ time, duration, frameRate, seek, label }) {
  const count = Math.round(duration * frameRate);
  const frame = time === null ? -1 : Math.min(Math.floor(time * frameRate + 1e-5), count - 1);
  // Seek into a frame, not onto its boundary, to avoid rounding to a neighbour.
  const step = delta => seek((frame + delta + 0.5) / frameRate);
  return <div className="frame-controls" role="group" aria-label={label + "，逐帧查看"}>
    <button disabled={frame <= 0} onClick={() => step(-1)}>上一帧</button>
    <span>{frame < 0 ? "共 " + count + " 帧" : frame + 1 + " / " + count}</span>
    <button disabled={frame >= count - 1} onClick={() => step(1)}>{frame < 0 ? "看首帧" : "下一帧"}</button>
  </div>;
}
