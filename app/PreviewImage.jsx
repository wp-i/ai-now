import { smallImage } from "../lib/preview-assets";

export default function PreviewImage({ src, alt, srcWidth, sizes, priority, ...props }) {
  const candidates = srcWidth > 800
    ? smallImage(src) + " 800w, " + src + " " + srcWidth + "w"
    : undefined;
  // The display copies are generated offline. Keep original files and srcsets intact.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} src={src} alt={alt} srcSet={candidates} sizes={candidates && sizes}
    decoding="async" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />;
}
