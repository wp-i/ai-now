import type { Metadata } from "next";

export function sharePreview(page: "home" | "updates", height: number, alt: string): Pick<Metadata, "openGraph" | "twitter"> {
  const url = "https://ai-now-cn-261113.wp9617.chatgpt.site/preview/ai-now-" + page + ".jpg";
  return {
    openGraph: {
      type: "website", siteName: "AI Now", locale: "zh_CN",
      images: [{ url, width: 1280, height, type: "image/jpeg", alt }],
    },
    twitter: { card: "summary_large_image", images: [{ url, alt }] },
  };
}
