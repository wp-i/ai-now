import { WorkActions } from "./WorkActions";

const dateFormat = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai", year: "numeric", month: "short", day: "numeric",
});

export function attribution(item) {
  return item.product.replace(/^(生图模型|修复模型|编辑模型) · /, "");
}

export default function WorkDetails({ item, title = false }) {
  return <div className="work-detail">
    {title && <h3>{item.title}</h3>}
    <div className="credit-line">
      <span>{item.section === "generated-clips" && item.role + " · "}{attribution(item)}</span>
      {item.date ? <time dateTime={item.date}>{item.dateLabel ?? dateFormat.format(new Date(item.date))}</time> : item.dateLabel}
    </div>
    <p>{item.summary}</p>
    {item.limit && <p className="work-limit">{item.limit}</p>}
    <WorkActions item={item} />
  </div>;
}
