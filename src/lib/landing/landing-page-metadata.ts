import type { Metadata } from "next";

import { loadArticleHeroForArtifact } from "@/lib/article-heroes";
import type { PageBlueprint } from "@/lib/schemas/contracts";
import { loadPublicSiteConfig } from "@/lib/site/public-site";

export function buildLandingPageMetadata(blueprint: PageBlueprint, slug: string): Metadata {
  const config = loadPublicSiteConfig();
  const robotsValue = blueprint.metadata.robots.toLowerCase().split(",").map((value) => value.trim()).join(",");
  const canIndex = robotsValue === "index,follow";
  let canonical = `${config.canonicalOrigin}/landing-page-builders/${slug}`;
  try {
    const candidate = new URL(blueprint.metadata.canonical_url ?? "");
    if (candidate.protocol === "https:" && candidate.origin === config.canonicalOrigin) canonical = candidate.toString();
  } catch {}
  const reviewedHero = loadArticleHeroForArtifact("direct-review", blueprint.metadata.url_slug, blueprint)?.asset;
  const socialImage = reviewedHero ? {
    url: new URL(reviewedHero.publicPath, config.canonicalOrigin).toString(),
    width: reviewedHero.width,
    height: reviewedHero.height,
    alt: reviewedHero.alt,
  } : undefined;

  return {
    title: blueprint.metadata.title_tag,
    description: blueprint.metadata.meta_description,
    robots: { index: canIndex, follow: canIndex },
    alternates: { canonical },
    openGraph: {
      type: "article",
      title: blueprint.metadata.title_tag,
      description: blueprint.metadata.meta_description,
      url: canonical,
      siteName: "VettedSaaSBlueprint",
      images: socialImage ? [socialImage] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: blueprint.metadata.title_tag,
      description: blueprint.metadata.meta_description,
      images: socialImage ? [socialImage.url] : undefined,
    },
  };
}
