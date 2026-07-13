import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const files = await Promise.all([
  readFile(new URL("../components/LandingPage.tsx", import.meta.url), "utf8"),
  readFile(new URL("../content/site-content.ts", import.meta.url), "utf8"),
  readFile(new URL("../app/privacy/page.tsx", import.meta.url), "utf8"),
  readFile(new URL("../lib/analytics.ts", import.meta.url), "utf8"),
]);
const source = files.join("\n");

test("required sections and five survey questions exist", () => {
  for (const marker of ["hero", "problem", "principles", "records", "transparency", "survey", "launch", "faq", "개인정보 처리 안내"]) assert.match(source, new RegExp(marker, "i"));
  const questionLines = files[0].match(/label: "/g) || [];
  assert.equal(questionLines.length, 5);
});

test("all specified analytics events are defined", () => {
  for (const event of ["page_view", "launch_cta_click", "lead_submit", "survey_start", "survey_complete", "interview_opt_in", "development_post_view"]) assert.match(source, new RegExp(`"${event}"`));
});

test("forms include labels, validation, status and spam controls", () => {
  for (const marker of ["htmlFor=", "required", "role={status.type", "loadedAt", "website", "getAttribution"]) assert.ok(source.includes(marker));
});

test("prohibited claims are absent", () => {
  const prohibitedParts = [["아토피", "치료"], ["아토피", "완화"], ["염증", "줄"], ["피부질환", "예방"], ["의료", "등급"], ["메디컬", "등급"], ["의사", "처방", "옷"], ["수면", "개선"], ["피부 장벽", "회복"], ["항균", "인체"], ["항염", "인체"]];
  for (const parts of prohibitedParts) {
    const pattern = new RegExp(parts.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\S]{0,24}"));
    assert.doesNotMatch(source, pattern, `prohibited claim pattern found: ${parts.join(" → ")}`);
  }
});

test("no obvious secret values are committed", () => {
  assert.doesNotMatch(source, /(?:sk-|AIza|ghp_)[A-Za-z0-9_-]{16,}/);
});
