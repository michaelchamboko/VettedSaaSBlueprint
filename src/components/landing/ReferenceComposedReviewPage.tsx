import Link from "next/link";
import { LegalTrustLinks } from "./LegalTrustLinks";

import type { PageBlueprint } from "@/lib/schemas/contracts";
import { getRenderableSectionOrder, shouldRenderReferenceSubheadline, type ReferenceComposedSectionKey } from "@/lib/landing/reference-composed";

import type { LandingPageRenderMode } from "./DirectReviewPage";
import { LandingPageMotion } from "./LandingPageMotion";
import { ReviewedArticleHero, type ReviewedArticleHeroAsset } from "@/components/public/ReviewedArticleHero";

function affiliateUrl(linkId: string, override?: string) {
  return override ?? "#affiliate-link-unavailable";
}

function getRenderableVisual(
  visual: PageBlueprint["hero"]["visual_asset"],
  mode: LandingPageRenderMode,
) {
  if (visual?.approval_status === "approved" && visual.approved_by_owner) return visual;
  return mode === "preview" && visual?.approval_status === "draft" ? visual : null;
}

function Arrow() {
  return <span aria-hidden="true" className="landing-reference-composed__cta-arrow">↗</span>;
}

function readableProofType(value: string) {
  const label = value.replace(/[_-]+/g, " ").trim().toLowerCase();
  return label ? `${label.charAt(0).toUpperCase()}${label.slice(1)}` : "Vendor documentation";
}

function Cta({ label, linkId, variant, override, primary = false, destinationLabel }: {
  label: string;
  linkId: string;
  variant: NonNullable<PageBlueprint["presentation"]>["cta"];
  override?: string;
  primary?: boolean;
  destinationLabel?: string;
}) {
  return (
    <a
      className="landing-reference-composed__cta"
      data-cta-variant={variant}
      data-track={primary ? "primary-cta" : undefined}
      data-link-id={linkId}
      data-motion={primary ? "primary-cta" : undefined}
      href={affiliateUrl(linkId, override)}
      rel="nofollow sponsored"
    >
      {destinationLabel ? <span className="landing-reference-composed__cta-copy">
        <span className="landing-reference-composed__cta-label">{label}</span>
        <span className="landing-reference-composed__cta-destination">{destinationLabel}</span>
      </span> : <span className="landing-reference-composed__cta-label">{label}</span>}
      <Arrow />
    </a>
  );
}

function SectionContent({ sectionKey, blueprint, affiliateUrlOverride }: {
  sectionKey: ReferenceComposedSectionKey;
  blueprint: PageBlueprint;
  affiliateUrlOverride?: string;
}) {
  const presentation = blueprint.presentation!;
  const isWebCatalogWorkspaceGuide = blueprint.metadata.url_slug === "how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces";

  switch (sectionKey) {
    case "problem_solution":
      return <><h2>The decision in context</h2><div className="landing-reference-composed__items landing-reference-composed__prose"><p className="landing-reference-composed__entry">{blueprint.problem_solution.problem}</p><p className="landing-reference-composed__entry">{blueprint.problem_solution.agitation}</p><p className="landing-reference-composed__entry">{blueprint.problem_solution.solution}</p></div></>;
    case "benefits":
      return <><h2>What changes in the work</h2><div className="landing-reference-composed__items">{blueprint.benefits.map((benefit, index) => <article className="landing-reference-composed__entry" key={benefit.benefit_title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{benefit.benefit_title}</h3><p>{benefit.benefit_description}</p><small>{benefit.feature_supporting_it}</small></article>)}</div></>;
    case "proof_blocks":
      return <><h2>Evidence to weigh</h2>{blueprint.metadata.reviewed_at ? <p>Sources reviewed <time dateTime={blueprint.metadata.reviewed_at}>{blueprint.metadata.reviewed_at.slice(0, 10)}</time>. Based on vendor documentation, not hands-on testing.</p> : null}<div className="landing-reference-composed__items">{blueprint.proof_blocks.map((proof) => <article className="landing-reference-composed__entry" key={`${proof.proof_type}-${proof.source_reference_id}`}>{isWebCatalogWorkspaceGuide ? <><span>{readableProofType(proof.proof_type)}</span><p>{proof.summary}</p><small>Source type: {readableProofType(proof.proof_type)}</small></> : <><span>{proof.proof_type}</span><p>{proof.summary}</p><small>Confidence {Math.round(proof.confidence_score * 100)}%</small></>}{proof.source_url ? <a href={proof.source_url} rel="noreferrer">Read official source</a> : null}</article>)}</div></>;
    case "how_it_works":
      return <><h2>How it fits the workflow</h2><ol className="landing-reference-composed__items">{blueprint.how_it_works.map((step) => <li className="landing-reference-composed__entry" key={step.step_number}><span>{String(step.step_number).padStart(2, "0")}</span><h3>{step.title}</h3><p>{step.description}</p></li>)}</ol></>;
    case "limitations":
      return <><h2>Where it may not fit</h2><div className="landing-reference-composed__items">{blueprint.limitations.map((limitation) => <article className="landing-reference-composed__entry" key={limitation.limitation}><h3>{limitation.limitation}</h3><p><strong>Who this affects:</strong> {limitation.who_it_affects}</p><p>{limitation.mitigation}</p></article>)}</div></>;
    case "objection_handling":
      return <><h2>Common objections, answered plainly</h2><div className="landing-reference-composed__items">{blueprint.objection_handling.map((item) => <details className="landing-reference-composed__entry" key={item.objection}><summary>{item.objection}<span aria-hidden="true">+</span></summary><p>{item.response}</p></details>)}</div></>;
    case "faq":
      return <><h2>Questions before the click</h2><div className="landing-reference-composed__items">{blueprint.faq.map((item, index) => <details className="landing-reference-composed__entry" key={item.question} data-track="faq-expand" data-faq-index={index}><summary>{item.question}<span aria-hidden="true">+</span></summary><p>{item.answer}</p></details>)}</div></>;
    case "closing_cta": {
      const closing = blueprint.cta_blocks[0];
      if (isWebCatalogWorkspaceGuide) {
        return <><h2>The verdict</h2><div className="landing-reference-composed__items"><div className="landing-reference-composed__entry landing-reference-composed__closing-entry"><div className="landing-reference-composed__closing-copy"><p>{closing.supporting_text}</p><p>The affiliate link opens the vendor website. Check current plan and download details before you install or pay.</p></div><Cta label={closing.label} linkId={closing.affiliate_link_id} variant={presentation.cta} override={affiliateUrlOverride} destinationLabel="Vendor site" /></div></div></>;
      }
      return <><h2>{closing.supporting_text}</h2><div className="landing-reference-composed__items"><div className="landing-reference-composed__entry landing-reference-composed__closing-entry"><p>Review the destination details before committing.</p><Cta label={closing.label} linkId={closing.affiliate_link_id} variant={presentation.cta} override={affiliateUrlOverride} /></div></div></>;
    }
  }
}

export function ReferenceComposedReviewPage({
  blueprint,
  mode = "production",
  affiliateUrlOverride,
  reviewedHero,
}: {
  blueprint: PageBlueprint;
  mode?: LandingPageRenderMode;
  affiliateUrlOverride?: string;
  reviewedHero?: ReviewedArticleHeroAsset | null;
}) {
  if (!blueprint.presentation) {
    throw new Error("reference_composed_v1 pages require a presentation recipe.");
  }
  if (!blueprint.hero.answer_snippet?.trim()) {
    throw new Error("reference_composed_v1 pages require a hero answer snippet.");
  }

  const { presentation } = blueprint;
  const visual = getRenderableVisual(blueprint.hero.visual_asset, mode);
  const answerSnippet = blueprint.hero.answer_snippet;
  const showSubheadline = shouldRenderReferenceSubheadline(answerSnippet, blueprint.hero.subheadline);
  const sections = getRenderableSectionOrder(blueprint);
  const isWebCatalogWorkspaceGuide = blueprint.metadata.url_slug === "how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces";
  const heroMedia = <div className="landing-reference-composed__hero-media" data-motion="hero-media">
    {reviewedHero ? <figure><ReviewedArticleHero asset={reviewedHero} /><figcaption className={isWebCatalogWorkspaceGuide ? undefined : "sr-only"}>{isWebCatalogWorkspaceGuide ? "Generated illustration, not a WebCatalog screenshot." : "Reviewed article visual"}</figcaption></figure> : visual ? <figure><img src={visual.asset_url} alt={visual.alt_text} /><figcaption className="sr-only">Approved product visual</figcaption></figure> : <aside><h2>{blueprint.problem_solution.problem}</h2><p>{blueprint.problem_solution.solution}</p></aside>}
  </div>;
  const decisionCopy = <div className="landing-reference-composed__decision-copy">
    {showSubheadline ? <p className="landing-reference-composed__subheadline">{blueprint.hero.subheadline}</p> : null}
    {blueprint.hero.risk_reversal ? <p className="landing-reference-composed__risk">{blueprint.hero.risk_reversal}</p> : null}
  </div>;
  const ctaCluster = <div className="landing-reference-composed__cta-cluster">
    {isWebCatalogWorkspaceGuide ? <p className="landing-reference-composed__review-scope">Documentation review{blueprint.metadata.reviewed_at ? <> checked <time dateTime={blueprint.metadata.reviewed_at}>{blueprint.metadata.reviewed_at.slice(0, 10)}</time></> : null}. No hands-on performance or security testing.</p> : null}
    <p className="landing-reference-composed__compact-disclosure">Paid-link note: {blueprint.affiliate_disclosure.short_disclosure}</p>
    <Cta label={blueprint.hero.primary_cta_label} linkId={blueprint.hero.primary_cta_link_id} variant={presentation.cta} override={affiliateUrlOverride} primary destinationLabel={isWebCatalogWorkspaceGuide ? "Vendor site" : undefined} />
  </div>;

  return (
    <main
      className="landing-reference-composed"
      data-motion-root={blueprint.metadata.url_slug}
      data-design-profile="reference_composed_v1"
      data-recipe-id={presentation.recipe_id}
      data-fingerprint={presentation.fingerprint}
      data-hero-variant={presentation.hero}
      data-typography-pair={presentation.typography}
      data-cta-variant={presentation.cta}
      data-motion-variant={presentation.motion}
      data-mobile-strategy={presentation.mobile}
      data-page-context={isWebCatalogWorkspaceGuide ? "webcatalog-workspaces" : undefined}
    >
      <div className="landing-reference-composed__frame">
        <nav className="landing-reference-composed__nav" data-motion="nav">
          <Link href="/" aria-label="VettedSaaSBlueprint home">VettedSaaSBlueprint</Link>
          <Link href="/affiliate-disclosure">Disclosure</Link>
        </nav>
        <section className="landing-reference-composed__hero">
          <div className="landing-reference-composed__hero-intro" data-motion="hero-copy">
            {isWebCatalogWorkspaceGuide ? <nav className="landing-reference-composed__breadcrumb" aria-label="Breadcrumb">
              <Link href="/#reviews">Reviews</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Productivity</span>
            </nav> : <p className="landing-reference-composed__eyebrow">Buyer decision brief</p>}
            <h1>{blueprint.hero.headline}</h1>
            <p className="landing-reference-composed__answer">{answerSnippet}</p>
          </div>
          {isWebCatalogWorkspaceGuide ? <><div className="landing-reference-composed__hero-decision">{ctaCluster}{decisionCopy}</div>{heroMedia}</> : <>{heroMedia}<div className="landing-reference-composed__hero-decision">{decisionCopy}{ctaCluster}</div></>}
        </section>
        {sections.map((sectionKey) => <section key={sectionKey} className="landing-reference-composed__section" data-section-key={sectionKey} data-section-family={presentation.section_variants[sectionKey]} data-motion="reveal"><div className="landing-reference-composed__divider" data-motion="divider" /><div className="landing-reference-composed__section-content"><SectionContent sectionKey={sectionKey} blueprint={blueprint} affiliateUrlOverride={affiliateUrlOverride} /></div></section>)}
        <footer className="landing-reference-composed__footer">
          <p>{blueprint.affiliate_disclosure.full_disclosure}</p>
          <LegalTrustLinks />
        </footer>
      </div>
      {blueprint.metadata.motion_profile === "gsap_editorial" ? <LandingPageMotion pageSlug={blueprint.metadata.url_slug} variant={presentation.motion} /> : null}
    </main>
  );
}
