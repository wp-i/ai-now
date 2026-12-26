import { Aperture, Clapperboard, Gamepad2, Globe2, Headphones, Info } from "lucide-react";
import { topicPath } from "../content/output-topics";

const labels = {
  creative: [Globe2, "网页"],
  software: [Gamepad2, "游戏"],
  audio: [Headphones, "声音"],
  images: [Aperture, "图像"],
  video: [Clapperboard, "视频"],
};

export default function WorkLabel({ item, home, text }) {
  const [Icon, label] = labels[item.topic];
  const contents = <><Icon size={17} strokeWidth={1.85} />{text || (home ? label : item.role)}</>;
  return home
    ? <a className="work-label" href={topicPath(item.topic)} aria-label={(text ? text + "，" : "") + "浏览" + label + "专题"}>{contents}</a>
    : <span className="work-label">{contents}</span>;
}

export function WorkHeader({ item, home, text }) {
  return <div className="stage-head">
    <WorkLabel item={item} home={home} text={text} />
    {home && <a className="about-work" href={topicPath(item.topic) + "#" + item.id}
      aria-label={"查看" + item.title + "的作品信息与出处"} title="作品信息与出处">
      <Info size={19} strokeWidth={1.85} />
    </a>}
  </div>;
}
