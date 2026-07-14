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

test("dermatologist participation and review transparency are explicit", () => {
  for (const marker of [
    "피부과전문의가 제품기획 전 과정에 직접 참여합니다.",
    "제품기획에 참여하는 이유",
    "전문의가 살펴보는",
    "제품별 검토기록",
    "샘플 검토 전후",
    "실제 담당 범위",
    "전문의 검토의",
    "치료효과를 보증하지",
  ]) assert.ok(source.includes(marker), `missing specialist marker: ${marker}`);

  for (const field of ["product_id", "product_name", "reviewer_name", "reviewer_role", "review_date", "review_scope", "issues_found", "changes_made", "evidence_reviewed", "review_status", "next_review_date"]) assert.ok(source.includes(field), `missing review field: ${field}`);
  for (const status of ["개발 중", "전문의 검토 중", "보완 중", "검토 완료", "출시 후 관찰 중"]) assert.ok(source.includes(status), `missing review status: ${status}`);
  assert.equal((files[1].match(/title: "/g) || []).filter((_, index) => index >= 0).length >= 7, true);
});

test("all specified analytics events are defined", () => {
  for (const event of ["page_view", "launch_cta_click", "lead_submit", "survey_start", "survey_complete", "interview_opt_in", "development_post_view"]) assert.match(source, new RegExp(`"${event}"`));
});

test("forms include labels, validation, status and spam controls", () => {
  for (const marker of ["htmlFor=", "required", "role={status.type", "loadedAt", "website", "getAttribution"]) assert.ok(source.includes(marker));
});

test("prohibited claims are absent", () => {
  const prohibitedParts = [["피부과전문의", "추천"], ["전문의", "인증"], ["의사", "안전", "보증"], ["의사", "처방", "옷"], ["병원급"], ["메디컬", "그레이드"], ["아토피", "치료"], ["아토피", "완화"], ["아토피", "예방"], ["염증", "감소"], ["염증", "줄"], ["피부질환", "예방"], ["의료", "등급"], ["메디컬", "등급"], ["수면", "개선"], ["피부 장벽", "회복"], ["저자극", "보장"], ["의학적으로", "안전"], ["항균", "인체"], ["항염", "인체"]];
  for (const parts of prohibitedParts) {
    const pattern = new RegExp(parts.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\S]{0,24}"));
    assert.doesNotMatch(source, pattern, `prohibited claim pattern found: ${parts.join(" → ")}`);
  }
});

test("no obvious secret values are committed", () => {
  assert.doesNotMatch(source, /(?:sk-|AIza|ghp_)[A-Za-z0-9_-]{16,}/);
});
