import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scanner = ".agents/skills/landing-page-uniqueness-review/scripts/summarize-page-duplicates.mjs";
const scoreKeys = [
  "evidence_score",
  "originality_score",
  "conversion_score",
  "compliance_score",
  "readability_score",
  "seo_safety_score",
  "overall_score",
] as const;

function page(name: string, score: number, headline = `${name} workspace guide`) {
  const bravo = name === "Bravo";
  return {
    metadata: {
      product_id: `${name}-product`,
      title_tag: `${name} workspace decision guide`,
      meta_description: bravo
        ? "Evaluate session isolation for agencies handling rotating customer credentials."
        : "Compare grouped app workspaces for consultants who manage recurring account sets.",
      target_keyword: `${name} workspace`,
    },
    affiliate_disclosure: { short_disclosure: "We may earn a commission from this referral." },
    hero: {
      headline,
      subheadline: bravo
        ? "Separate sign-ins while moving between short client assignments."
        : "Keep recurring tools together across stable consulting engagements.",
      primary_cta_label: `Visit ${name}`,
      primary_cta_link_id: `${name}-affiliate-link`,
      risk_reversal: bravo
        ? "Confirm session controls in the vendor help center."
        : "Compare workspace limits with your account inventory.",
    },
    problem_solution: {
      problem: bravo
        ? "Agencies can lose track of temporary credentials during rapid handoffs."
        : "Consultants can spend time rebuilding the same recurring app collection.",
      solution: bravo
        ? "Documented session containers may separate those short assignments."
        : "Saved workspace groups may retain the recurring collection.",
    },
    benefits: [{
      benefit_title: bravo ? "Temporary session isolation" : "Recurring app collections",
      benefit_description: bravo
        ? "Keep rotating credentials apart during brief agency projects."
        : "Reopen a familiar set of tools for each consulting engagement.",
      source_reference_ids: [`${name}-source`],
    }],
    limitations: [{
      limitation: bravo
        ? "Temporary assignments still need an offboarding routine."
        : "Large collections still require deliberate naming conventions.",
      mitigation: bravo
        ? "Document credential removal when each agency project closes."
        : "Choose a naming pattern before importing recurring tools.",
      evidence_claim_id: `${name}-limitation`,
    }],
    proof_blocks: [{
      source_reference_id: `${name}-source`,
      evidence_claim_id: `${name}-claim`,
    }],
    cta_blocks: [{ affiliate_link_id: `${name}-affiliate-link` }],
    faq: [{
      question: bravo ? "Can sessions be removed after an agency project?" : "Can a collection reopen for recurring work?",
      answer: bravo
        ? "Review the documented removal controls for temporary sessions."
        : "Review the documented persistence behavior for saved collections.",
      source_reference_ids: [`${name}-source`],
    }],
    quality_scores: Object.fromEntries(scoreKeys.map((key) => [key, score])),
  };
}

async function scan(pages: Array<{ name: string; data: unknown }>, target?: string) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "landing-uniqueness-scores-"));
  try {
    for (const entry of pages) {
      await writeFile(path.join(dir, `${entry.name}.json`), `${JSON.stringify(entry.data, null, 2)}\n`);
    }
    const args = [scanner, dir, "--draft-input", "--report-only", "--json"];
    if (target) args.push("--target", `${target}.json`);
    const result = spawnSync(process.execPath, args, {
      cwd: repoRoot,
      encoding: "utf8",
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    return JSON.parse(result.stdout);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("distinct copy with score proximity at the threshold is advisory and passes", async () => {
  const report = await scan([
    { name: "alpha", data: page("Alpha", 80) },
    { name: "bravo", data: page("Bravo", 85) },
  ]);

  assert.equal(report.status, "pass", JSON.stringify(report, null, 2));
  assert.equal(report.summary.finding_count, 0);
  assert.equal(report.summary.warning_count, 1);
  assert.equal(report.summary.score_delta_advisory_count, 1);
  assert.equal(report.score_delta_groups.length, 0);
  assert.equal(report.score_delta_advisories.length, 1);
  assert.equal(report.score_delta_advisories[0].reason_code, "score_proximity_requires_rationale");
  assert.equal(report.score_delta_advisories[0].max_delta, 5);
});

test("pair-level near-copy evidence makes a near score group hard", async () => {
  const report = await scan([
    { name: "alpha", data: page("Alpha", 80, "Organize client apps into separate workspace groups") },
    { name: "bravo", data: page("Bravo", 84, "Organize customer apps into separate workspace groups") },
  ]);

  assert.equal(report.status, "fail");
  assert.equal(report.score_delta_advisories.length, 0);
  assert.equal(report.score_delta_groups.length, 1);
  assert.equal(report.score_delta_groups[0].reason_code, "copied_score_signature");
  assert.ok(report.summary.finding_count >= 2);
});

test("an identical seven-score signature remains one hard score-signature finding", async () => {
  const report = await scan([
    { name: "alpha", data: page("Alpha", 82) },
    { name: "bravo", data: page("Bravo", 82) },
  ]);

  assert.equal(report.status, "fail");
  assert.equal(report.score_signature_groups.length, 1);
  assert.equal(report.score_delta_groups.length, 0);
  assert.equal(report.score_delta_advisories.length, 0);
  assert.equal(report.summary.score_signature_group_count, 1);
  assert.equal(report.summary.finding_count, 1);
});

test("score proximity outside the threshold is neither a finding nor an advisory", async () => {
  const report = await scan([
    { name: "alpha", data: page("Alpha", 80) },
    { name: "bravo", data: page("Bravo", 86) },
  ]);

  assert.equal(report.status, "pass", JSON.stringify(report, null, 2));
  assert.equal(report.score_delta_groups.length, 0);
  assert.equal(report.score_delta_advisories.length, 0);
  assert.equal(report.summary.warning_count, 0);
});

test("target filtering recomputes score-advisory files, pairs, and aggregates", async () => {
  const charlie = page("Bravo", 85);
  charlie.quality_scores = {
    ...charlie.quality_scores,
    evidence_score: 90,
  };
  const report = await scan([
    { name: "alpha", data: page("Alpha", 80) },
    { name: "bravo", data: page("Bravo", 85) },
    { name: "charlie", data: charlie },
  ], "alpha");

  assert.equal(report.status, "pass");
  assert.equal(report.score_delta_advisories.length, 1);
  assert.deepEqual(report.score_delta_advisories[0].files, ["alpha.json", "bravo.json"]);
  assert.equal(report.score_delta_advisories[0].pairs.length, 1);
  assert.equal(report.score_delta_advisories[0].max_delta, 5);
  assert.equal(report.score_delta_advisories[0].avg_delta, 5);
});
