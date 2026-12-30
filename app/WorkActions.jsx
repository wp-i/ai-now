"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, Copy, Link2, ScanEye, X } from "lucide-react";
import { topicPath } from "../content/output-topics";
import { pauseOtherMedia } from "./media-playback";

export function Dialog({ title, children, onClose, className }) {
  const dialog = useRef(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    pauseOtherMedia(element);
    element.showModal();
    return () => {
      element.close();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={dialog} className={className} aria-label={title}
    onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="dialog-content">
      <button type="button" className="round-control close-dialog" aria-label="关闭" onClick={onClose} autoFocus>
        <X size={21} />
      </button>
      {children}
    </div>
  </dialog>;
}

export function CopyLink({ href, title, kind = "作品" }) {
  const [feedback, setFeedback] = useState("");
  const [fallback, setFallback] = useState("");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    const url = new URL(href, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("已复制");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setFeedback(""), 2200);
    } catch {
      setFallback(url);
    }
  }
  return <>
    <button className="copy-work" onClick={copy} aria-label={feedback || "复制" + kind + "链接，" + title} title={"复制" + kind + "链接"}>
      {feedback ? <Check size={16} /> : <Copy size={16} />}
      <span aria-live="polite">{feedback || "复制链接"}</span>
    </button>
    {fallback && <input type="text" className="copy-fallback" readOnly value={fallback}
      aria-label={kind + "链接，请手动复制"} autoFocus onFocus={event => event.currentTarget.select()} />}
  </>;
}

export function WorkActions({ item }) {
  return <div className="work-actions">
    <a href={item.source.url} rel="noopener noreferrer" target="_blank">
      <Link2 size={17} />{item.source.label}
    </a>
    {item.credit && <a href={item.credit.url} rel="noopener noreferrer" target="_blank">{item.credit.label}</a>}
    <CopyLink href={topicPath(item.topic) + "#" + item.id} title={item.title} />
  </div>;
}

export function SelectionNotes() {
  const [open, setOpen] = useState(false);
  return <>
    <button className="selection-notes" onClick={() => setOpen(true)} aria-haspopup="dialog">
      <ScanEye size={19} strokeWidth={1.8} />收录标准
    </button>
    {open && <Dialog className="notes-dialog" title="收录标准" onClose={() => setOpen(false)}>
      <h2>收录标准</h2>
      <p>每件作品都要能体验、能找到出处，也要说得清 AI 做了哪一部分。</p>
      <h3>图像与视频</h3>
      <p>写实作品看手指、光影和反射。动画看动作、构图和角色能否跨镜头保持一致。能播放的片段注明观察时间点，封面、报道截图和原作者链接分别标注。</p>
      <h3>编辑与修复</h3>
      <p>保留同一场景的原始输入和处理结果。重建的纹理、颜色可能偏离现场，和从文字生成的影像分开展示。</p>
      <h3>声音</h3>
      <p>改编与降噪要能切到同一秒复听。完整歌曲要跨段试听，检查人声、乐器和转场是否连贯。</p>
      <h3>游戏与网页</h3>
      <p>实际进入关卡或操作核心控件，确认输入能改变结果。核对模型、创作者和第三方素材的分工。</p>
      <h3>模型动态</h3>
      <p>核对厂商公告的日期、功能和开放范围。第三方实测注明来源、条件和局限，站内练习单独计时。作品入选还要检查原作和制作条件。</p>
      <p className="notes-credit">优先寻找近期原作。每件作品只代表这一次结果，模型排名和热度不决定入选。各专题可查看原作与制作条件。</p>
    </Dialog>}
  </>;
}
