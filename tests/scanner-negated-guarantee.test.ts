import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { hasFlaggablePatternMatch } from "../scripts/scanner-negation.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nodePath = process.execPath;
const fixturePath = path.join(repoRoot, "src/generated/landing-pages/elevenlabs-ai-voice-generator.json");

const scanners = {
  compliance: {
    script: ".agents/skills/affiliate-compliance-review/scripts/summarize-compliance-risks.mjs",
    collection: (report: unknown) => (report as { issue_arrays?: { claim_issues?: unknown[] } }).issue_arrays?.claim_issues ?? [],
    fieldKey: "input_path",
  },
  conversion: {
    script: ".agents/skills/conversion-copy-review/scripts/summarize-conversion-copy-risks.mjs",
    collection: (report: unknown) => (report as { issues?: unknown[] }).issues ?? [],
    fieldKey: "field_path",
  },
  uniqueness: {
    script: ".agents/skills/landing-page-uniqueness-review/scripts/summarize-page-duplicates.mjs",
    collection: (report: unknown) => (report as { artifact_qa_issues?: unknown[] }).artifact_qa_issues ?? [],
    fieldKey: "field",
  },
};

async function baseFixture(): Promise<Record<string, unknown>> {
  return JSON.parse(await readFile(fixturePath, "utf8")) as Record<string, unknown>;
}

function faqAnswerIssues(report: unknown, scanner: (typeof scanners)[keyof typeof scanners]): unknown[] {
  return (scanner.collection(report) as Array<Record<string, unknown>>).filter(
    (item) => item[scanner.fieldKey] === "faq.0.answer",
  );
}

async function scanAnswer(name: keyof typeof scanners, answer: string) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "scanner-neg-"));
  try {
    const fixture = await baseFixture();
    const faq = fixture.faq as Array<Record<string, unknown>>;
    faq[0].answer = answer;
    await writeFile(path.join(dir, "page.json"), JSON.stringify(fixture), "utf8");
    const result = spawnSync(nodePath, [scanners[name].script, dir, "--draft-input", "--json"], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    assert.ok(result.status === 0 || result.status === 1, result.stderr || result.stdout);
    return JSON.parse(result.stdout) as unknown;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const NEGATED_CASES = [
  "Yes. Check the inboxes your readers use and review the final message before sending. A visual editor alone cannot guarantee consistent rendering.",
  "Results are not guaranteed.",
  "There is no guarantee of uptime.",
];

const FLAGGED_CASES = [
  "We guarantee consistent rendering.",
  "A visual editor alone cannot guarantee consistent rendering, but we guarantee results for every customer.",
  "Cannot guarantee X. Guaranteed results for Y.",
  "Our results are not less guaranteed.",
  "Do not avoid a guarantee.",
];

for (const scannerName of Object.keys(scanners) as Array<keyof typeof scanners>) {
  for (const answer of NEGATED_CASES) {
    test(`${scannerName}: negated guarantee is not flagged (${answer.slice(0, 40)}...)`, async () => {
      const report = await scanAnswer(scannerName, answer);
      const scanner = scanners[scannerName];
      const matches = faqAnswerIssues(report, scanner);
      assert.equal(matches.length, 0, `${scannerName} unexpectedly flagged faq.0.answer`);
    });
  }

  for (const answer of FLAGGED_CASES) {
    test(`${scannerName}: guarantee claim is flagged (${answer.slice(0, 40)}...)`, async () => {
      const report = await scanAnswer(scannerName, answer);
      const scanner = scanners[scannerName];
      const matches = faqAnswerIssues(report, scanner);
      assert.ok(matches.length > 0, `${scannerName} did not flag faq.0.answer`);
    });
  }
}

// Scanner-specific price/refund/discount retention.
test("compliance: price term remains flagged", async () => {
  const report = await scanAnswer("compliance", "The plan costs $50 per month.");
  const matches = faqAnswerIssues(report, scanners.compliance);
  assert.ok(matches.length > 0);
});

test("compliance: refund term remains flagged", async () => {
  const report = await scanAnswer("compliance", "Full refund available for all plans.");
  const matches = faqAnswerIssues(report, scanners.compliance);
  assert.ok(matches.length > 0);
});

test("compliance: discount term remains flagged", async () => {
  const report = await scanAnswer("compliance", "Get 50% off your first year.");
  const matches = faqAnswerIssues(report, scanners.compliance);
  assert.ok(matches.length > 0);
});

test("uniqueness: pricing term remains flagged", async () => {
  const answer = "Current pricing is subject to change.";
  const report = await scanAnswer("uniqueness", answer);
  const matches = faqAnswerIssues(report, scanners.uniqueness);
  assert.ok(matches.length > 0);
});

test("uniqueness: refund term remains flagged", async () => {
  const report = await scanAnswer("uniqueness", "Full refund available for all plans.");
  const matches = faqAnswerIssues(report, scanners.uniqueness);
  assert.ok(matches.length > 0);
});

test("uniqueness: discount term remains flagged", async () => {
  const answer = "A discount is available.";
  const report = await scanAnswer("uniqueness", answer);
  const matches = faqAnswerIssues(report, scanners.uniqueness);
  assert.ok(matches.length > 0);
});

test("conversion: discount wording remains flagged", async () => {
  const report = await scanAnswer("conversion", "Get 50% off your first year.");
  const matches = faqAnswerIssues(report, scanners.conversion);
  assert.ok(matches.length > 0);
});

// Non-guarantee negation does not suppress an independent guarantee.
test("compliance: unrelated negation does not suppress guarantee", async () => {
  const answer = "We never offer refunds, but performance is guaranteed.";
  const report = await scanAnswer("compliance", answer);
  const matches = faqAnswerIssues(report, scanners.compliance);
  assert.ok(matches.length > 0);
});

// Helper edge cases.
test("helper: simple negated guarantee is not flaggable", () => {
  const value = "Results are not guaranteed.";
  const pattern = /guaranteed/i;
  assert.equal(hasFlaggablePatternMatch(pattern, value), false);
});

test("helper: double-negative guarantee remains flaggable", () => {
  const value = "Do not avoid a guarantee.";
  const pattern = /guarantee/i;
  assert.equal(hasFlaggablePatternMatch(pattern, value), true);
});

test("helper: comparative negation remains flaggable", () => {
  const value = "Our results are not less guaranteed.";
  const pattern = /guaranteed/i;
  assert.equal(hasFlaggablePatternMatch(pattern, value), true);
});

test("helper: sensitive terms require whole-token boundaries", () => {
  assert.equal(hasFlaggablePatternMatch(/ratings?/i, "Verify operating-system support before migrating."), false);
  assert.equal(hasFlaggablePatternMatch(/SSO/i, "We did not measure processor load."), false);
  assert.equal(hasFlaggablePatternMatch(/ratings?/i, "The product displays user ratings."), true);
  assert.equal(hasFlaggablePatternMatch(/SSO/i, "The vendor advertises SSO."), true);
});

test("helper: bounded denials suppress only the denied claim", () => {
  const basis = /\b(independent|verified|tested|hands[-\s]?on)\b/i;
  const security = /\bsecurity\b/i;
  assert.equal(hasFlaggablePatternMatch(basis, "We tested neither method."), false);
  assert.equal(hasFlaggablePatternMatch(basis, "Neither method was tested here."), false);
  assert.equal(hasFlaggablePatternMatch(basis, "This review is not a hands-on test."), false);
  assert.equal(hasFlaggablePatternMatch(security, "The session description is not a security assessment."), false);
  assert.equal(hasFlaggablePatternMatch(basis, "This was not hands-on, but the result is verified."), true);
  assert.equal(hasFlaggablePatternMatch(security, "This is not a benchmark, but security is guaranteed."), true);
});

test("helper: buyer requirements and buyer trials are not publisher attestations", () => {
  const basis = /\b(independent|tested)\b/i;
  const security = /\bsecurity\b/i;
  assert.equal(hasFlaggablePatternMatch(basis, "Anyone who needs independent security assurance should seek a separate audit."), false);
  assert.equal(hasFlaggablePatternMatch(security, "Anyone who needs independent security assurance should seek a separate audit."), false);
  assert.equal(hasFlaggablePatternMatch(basis, "Choose Pro when one person's tested setup exceeds Basic."), false);
  assert.equal(hasFlaggablePatternMatch(basis, "Our tested setup exceeded Basic."), true);
  assert.equal(hasFlaggablePatternMatch(security, "The vendor provides independent security assurance."), true);
});

test("helper: buyer context never suppresses unrelated sensitive claims", () => {
  assert.equal(hasFlaggablePatternMatch(/\bsecure\b/i, "Check your secure setup."), true);
  assert.equal(hasFlaggablePatternMatch(/\bguaranteed\b/i, "Choose your guaranteed workflow."), true);
  assert.equal(hasFlaggablePatternMatch(/\bverified\b/i, "You need tools and WebCatalog offers verified results."), true);
  assert.equal(hasFlaggablePatternMatch(/\bsecurity\b/i, "We need tools with WebCatalog security."), true);
});

test("helper: clause boundaries preserve positive claims beside a buyer requirement", () => {
  const basis = /\b(independent|verified)\b/i;
  assert.equal(hasFlaggablePatternMatch(basis, "Anyone who needs independent security assurance; WebCatalog offers verified results."), true);
  assert.equal(hasFlaggablePatternMatch(basis, "Anyone who needs independent security assurance, but WebCatalog is verified."), true);
  assert.equal(hasFlaggablePatternMatch(basis, "Anyone who needs independent security assurance. WebCatalog is verified."), true);
  assert.equal(hasFlaggablePatternMatch(/\btested\b/i, "You need tools, WebCatalog's tested workflow saves hours."), true);
  assert.equal(hasFlaggablePatternMatch(/\btested\b/i, "You need tools and WebCatalog's tested workflow saves hours."), true);
  assert.equal(
    hasFlaggablePatternMatch(/\b(independent|verified)\b/i, "Teams need independent security and WebCatalog's verified workflow."),
    true,
  );
});

test("helper: comma-separated buyer requirement lists remain non-attestations", () => {
  const requirement = /\b(independent|security|privacy|compliance)\b/i;
  assert.equal(
    hasFlaggablePatternMatch(requirement, "Teams who need independent security, privacy, and compliance assurance should seek a separate audit."),
    false,
  );
  assert.equal(
    hasFlaggablePatternMatch(
      /\bsecurity\b/i,
      "Anyone who needs measured performance, notification reliability or independent security assurance should require separate evidence.",
    ),
    false,
  );
});

test("helper: demonstrated substring exclusions do not hide other morphological claims", () => {
  assert.equal(hasFlaggablePatternMatch(/security/i, "The vendor promises cybersecurity controls."), true);
  assert.equal(hasFlaggablePatternMatch(/ratings?/i, "The page displays customer ratings."), true);
  assert.equal(hasFlaggablePatternMatch(/stars?/i, "The listing claims five stars."), true);
  assert.equal(hasFlaggablePatternMatch(/live/i, "The vendor claims live monitoring."), true);
});

test("helper: negative product-security claims remain evidence-sensitive", () => {
  assert.equal(hasFlaggablePatternMatch(/secure/i, "The product is not secure."), true);
  assert.equal(hasFlaggablePatternMatch(/encrypted/i, "Stored data is not encrypted."), true);
  assert.equal(hasFlaggablePatternMatch(/GDPR/i, "The service is not GDPR compliant."), true);
  assert.equal(hasFlaggablePatternMatch(/security/i, "This review is not a security assessment."), false);
  assert.equal(hasFlaggablePatternMatch(/hands[-\s]?on/i, "This is not a hands-on test."), false);
});
