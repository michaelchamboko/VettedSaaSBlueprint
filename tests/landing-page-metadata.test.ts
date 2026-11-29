import assert from "node:assert/strict";
import test from "node:test";

import { buildLandingPageMetadata } from "../src/lib/landing/landing-page-metadata";
import { pageBlueprintSchema } from "../src/lib/schemas/contracts";
import webCatalogBlueprint from "../src/generated/landing-pages/how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces.json";
import diginiusBlueprint from "../src/generated/landing-pages/how-can-agencies-consolidate-cross-channel-ppc-data-and-lead-scoring.json";
import { readFileSync } from "node:fs";

const slug = "how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces";

test("published reviews expose page-specific social metadata and keep the canonical route", () => {
  const metadata = buildLandingPageMetadata(pageBlueprintSchema.parse(webCatalogBlueprint), slug);
  const expectedCanonical = `https://vettedsaasblueprint.online/landing-page-builders/${slug}`;

  assert.equal(metadata.alternates?.canonical, expectedCanonical);
  assert.equal(metadata.openGraph?.title, metadata.title);
  assert.equal(metadata.openGraph?.description, metadata.description);
  assert.equal(metadata.openGraph?.url, expectedCanonical);
  assert.equal(metadata.openGraph?.type, "article");
  assert.equal(metadata.twitter?.title, metadata.title);
  assert.equal(metadata.twitter?.description, metadata.description);
  assert.equal(metadata.twitter?.card, "summary_large_image");
  assert.deepEqual(metadata.twitter?.images, ["https://vettedsaasblueprint.online/images/direct-review-how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces-hero.webp"]);
  assert.deepEqual(metadata.openGraph?.images, [{
    url: "https://vettedsaasblueprint.online/images/direct-review-how-can-you-organize-multiple-web-apps-into-dedicated-desktop-workspaces-hero.webp",
    width: 1600,
    height: 900,
    alt: "Conceptual illustration of app tiles grouped into two workspaces, each paired with separate geometric account markers.",
  }]);
});

test("published reviews without a hero sidecar retain the inherited large-card behavior", () => {
  const blueprint = pageBlueprintSchema.parse(diginiusBlueprint);
  const metadata = buildLandingPageMetadata(blueprint, blueprint.metadata.url_slug);

  assert.equal(metadata.twitter?.card, "summary_large_image");
  assert.equal(metadata.twitter?.images, undefined);
  assert.equal(metadata.openGraph?.images, undefined);
});

test("the public route keeps title and description bindings visible to static release scanners", () => {
  const route = readFileSync("src/app/landing-page-builders/[slug]/page.tsx", "utf8");
  assert.match(route, /title:\s*blueprint\.metadata\.title_tag/);
  assert.match(route, /description:\s*blueprint\.metadata\.meta_description/);
  assert.doesNotMatch(route, /export function buildLandingPageMetadata/);
});
