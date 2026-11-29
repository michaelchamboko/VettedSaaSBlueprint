import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DirectReviewPage } from "@/components/landing/DirectReviewPage";
import { getPublishedLandingPageRecord, listPublishedLandingPageParams } from "@/lib/generated/landing-pages";
import { loadArticleHeroForArtifact } from "@/lib/article-heroes";
import { buildLandingPageMetadata } from "@/lib/landing/landing-page-metadata";

export const dynamic = "force-static";

export function generateStaticParams() {
  return listPublishedLandingPageParams();
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const published = getPublishedLandingPageRecord(slug);
  if (!published) return { title: "Page not found" };
  const { blueprint } = published;
  return {
    ...buildLandingPageMetadata(blueprint, slug),
    title: blueprint.metadata.title_tag,
    description: blueprint.metadata.meta_description,
  };
}

export default async function LandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const published = getPublishedLandingPageRecord(slug);
  if (!published) notFound();
  const reviewedHero = loadArticleHeroForArtifact("direct-review", published.blueprint.metadata.url_slug, published.blueprint)?.asset;
  return (
    <DirectReviewPage
      blueprint={published.blueprint}
      affiliateUrlOverride={published.exactAffiliateUrl ?? undefined}
      reviewedHero={reviewedHero}
    />
  );
}
