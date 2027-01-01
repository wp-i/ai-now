import { brandName, projectSlug, siteOrigin } from "./brand";
import type { Metadata } from "next";

export function sharePreview(page: "home" | "updates", height: number, alt: string): Pick<Metadata, "openGraph" | "twitter"> {
  const url = siteOrigin + "/preview/" + projectSlug + "-" + page + ".jpg";
  return {
    openGraph: {
      type: "website", siteName: brandName, locale: "zh_CN",
      images: [{ url, width: 1280, height, type: "image/jpeg", alt }],
    },
    twitter: { card: "summary_large_image", images: [{ url, alt }] },
  };
}
