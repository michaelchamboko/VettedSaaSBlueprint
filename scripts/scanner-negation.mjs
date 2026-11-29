const NEGATION_CUES = new Set([
  "no", "not", "never", "none", "cannot", "cant", "can't", "wont", "won't",
  "dont", "don't", "doesnt", "doesn't", "didnt", "didn't", "couldnt", "couldn't",
  "wouldnt", "wouldn't", "shouldnt", "shouldn't", "isnt", "isn't", "arent", "aren't",
  "wasnt", "wasn't", "werent", "weren't", "without", "unable", "fails", "fail",
  "failed", "refuse", "refuses", "avoid", "avoids",
]);

const ALLOWED_BETWEEN_NEGATION_AND_GUARANTEE = new Set([
  "fully", "always", "completely", "consistently", "really", "truly", "ever",
  "absolutely", "totally", "entirely", "likely", "possibly", "necessarily",
  "be", "been", "being", "a", "an", "the", "any", "all",
]);

const ALLOWED_BUYER_REQUIREMENT_PREFIX = new Set([
  "a", "an", "any", "and", "or", "independent", "independently", "security", "privacy",
  "compliance", "audit", "assurance", "verified", "tested", "measured", "performance", "notification",
  "reliability",
]);

const WORD_CHARACTER = /[\p{L}\p{N}_]/u;
const CLAIM_BOUNDARY = /[.?!;:]/g;
const CONTRAST_BOUNDARY = /\b(?:but|however|yet|although)\b/gi;

function hasWholeTokenBoundaries(value, index, matchedText) {
  const first = matchedText[0];
  const last = matchedText.at(-1);
  if (WORD_CHARACTER.test(first) && index > 0 && WORD_CHARACTER.test(value[index - 1])) return false;
  const end = index + matchedText.length;
  if (WORD_CHARACTER.test(last) && end < value.length && WORD_CHARACTER.test(value[end])) return false;
  return true;
}

function wholeTokenMatch(value, match) {
  const matchedText = match[0];
  const needsStrictBoundary = /^(?:ratings?|sso)$/i.test(matchedText);
  if (needsStrictBoundary && !hasWholeTokenBoundaries(value, match.index, matchedText)) return null;
  return { index: match.index, text: matchedText };
}

function claimSegmentBefore(value, index) {
  const prefix = value.slice(0, index);
  let boundary = -1;
  for (const match of prefix.matchAll(CLAIM_BOUNDARY)) boundary = Math.max(boundary, match.index ?? -1);
  for (const match of prefix.matchAll(CONTRAST_BOUNDARY)) boundary = Math.max(boundary, (match.index ?? -1) + match[0].length - 1);
  return prefix.slice(boundary + 1);
}

function normalizedTokens(value) {
  return value.trim().split(/\s+/).filter(Boolean).map((token) => token.toLowerCase().replace(/[^a-z']/g, ""));
}

function isReviewBoundaryTerm(value, index, matchedText) {
  const term = matchedText.trim();
  if (/^(?:tested|test|hands[-\s]?on|our tests?|we tested|our experience)$/i.test(term)) return true;
  const following = value.slice(index + matchedText.length);
  return /^(?:security|privacy|compliance|independent)$/i.test(term)
    && /^\s+(?:assessment|review|test|testing|audit)\b/i.test(following);
}

function isSimpleNegatedClaim(value, index, matchedText) {
  const before = claimSegmentBefore(value, index);
  const recent = normalizedTokens(before).slice(-6);
  let negIndex = -1;
  let negationCount = 0;
  for (let i = recent.length - 1; i >= 0; i -= 1) {
    if (NEGATION_CUES.has(recent[i])) {
      negationCount += 1;
      if (negIndex === -1) negIndex = i;
    }
  }
  if (negIndex !== -1 && negationCount === 1) {
    const between = recent.slice(negIndex + 1);
    if (between.every((token) => ALLOWED_BETWEEN_NEGATION_AND_GUARANTEE.has(token))) {
      return isReviewBoundaryTerm(value, index, matchedText);
    }
  }

  const following = normalizedTokens(value.slice(index + matchedText.length, index + matchedText.length + 32));
  const neitherAfter = following[0] === "neither";
  const neitherPassiveBefore = /\bneither\b(?:\s+[^\s,.!?;:]+){0,3}\s+(?:is|are|was|were|has been|have been)\s*$/i.test(before);
  return (neitherAfter || neitherPassiveBefore) && isReviewBoundaryTerm(value, index, matchedText);
}

function isBuyerRequirementOrTrialContext(value, index, matchedText) {
  const before = claimSegmentBefore(value, index);
  const after = value.slice(index + matchedText.length);
  const buyerTrial = /^tested$/i.test(matchedText.trim())
    && /\b(?:whose|your|their|buyer(?:'s)?|reader(?:'s)?|person(?:'s)?|user(?:'s)?|team(?:'s)?)\s*$/i.test(before)
    && /^\s+(?:setup|configuration|trial|evaluation|workflow)\b/i.test(after);
  const requirementCues = [...before.matchAll(/\b(?:needs?|requires?|seeks?|wants?)\b/gi)];
  const lastRequirement = requirementCues.at(-1);
  const requirementSubject = lastRequirement ? before.slice(0, lastRequirement.index ?? 0) : "";
  const requirementTail = lastRequirement ? before.slice((lastRequirement.index ?? 0) + lastRequirement[0].length) : "";
  const requirementTailTokens = normalizedTokens(requirementTail);
  const boundedRequirementPhrase = requirementTailTokens.length <= 12
    && requirementTailTokens.every((token) => ALLOWED_BUYER_REQUIREMENT_PREFIX.has(token));
  const requirement = Boolean(lastRequirement)
    && /\b(?:anyone|buyers?|readers?|users?|teams?|organizations?|people|you)\s+(?:(?:who|that)\s+)?$/i.test(requirementSubject)
    && boundedRequirementPhrase
    && !/\b(?:offers?|provides?|delivers?|guarantees?|claims?|advertises?|includes?|supports?|is|are|has|have)\b/i.test(requirementTail)
    && /^(?:independent|security|privacy|compliance|audit|assurance|verified|tested)$/i.test(matchedText.trim());
  return buyerTrial || requirement;
}

export function isNegatedGuaranteeTerm(value, index) {
  const boundaryChars = [".", "?", "!", ";", ":", ","];
  let boundary = -1;
  for (const char of boundaryChars) {
    const found = value.lastIndexOf(char, index - 1);
    if (found > boundary) boundary = found;
  }
  const start = boundary === -1 ? 0 : boundary + 1;
  const prefix = value.slice(start, index);
  const tokens = prefix.trim().split(/\s+/).filter(Boolean);
  const recent = tokens.slice(-6);

  let negIndex = -1;
  let negationCount = 0;
  for (let i = recent.length - 1; i >= 0; i -= 1) {
    const normalized = recent[i].toLowerCase().replace(/[^a-z']/g, "");
    if (NEGATION_CUES.has(normalized)) {
      negationCount += 1;
      if (negIndex === -1) negIndex = i;
    }
  }
  if (negIndex === -1) return false;
  // Double negatives or negated commands are not simple denials.
  if (negationCount > 1) return false;

  const between = recent.slice(negIndex + 1);
  if (!between.every((token) => {
    const normalized = token.toLowerCase().replace(/[^a-z']/g, "");
    return ALLOWED_BETWEEN_NEGATION_AND_GUARANTEE.has(normalized);
  })) {
    return false;
  }
  return true;
}

export function hasFlaggablePatternMatch(pattern, value) {
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  const globalPattern = new RegExp(pattern.source, flags);
  let match;
  while ((match = globalPattern.exec(value)) !== null) {
    if (match.index === globalPattern.lastIndex) {
      globalPattern.lastIndex += 1;
    }
    const boundedMatch = wholeTokenMatch(value, match);
    if (!boundedMatch) {
      continue;
    }
    const matchedText = boundedMatch.text;
    globalPattern.lastIndex = Math.max(globalPattern.lastIndex, boundedMatch.index + matchedText.length);
    if (/guarantee/i.test(matchedText) && isNegatedGuaranteeTerm(value, boundedMatch.index)) {
      continue;
    }
    if (isSimpleNegatedClaim(value, boundedMatch.index, matchedText) || isBuyerRequirementOrTrialContext(value, boundedMatch.index, matchedText)) {
      continue;
    }
    globalPattern.lastIndex = 0;
    return true;
  }
  globalPattern.lastIndex = 0;
  return false;
}
