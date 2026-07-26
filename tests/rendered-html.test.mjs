import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const paths = [
  "../components/LandingPage.tsx",
  "../components/ThankYouClient.tsx",
  "../content/site-content.ts",
  "../app/layout.tsx",
  "../app/privacy/page.tsx",
  "../app/api/submit/route.ts",
  "../db/client.ts",
  "../lib/analytics.ts",
];
const files = await Promise.all(paths.map((path) => readFile(new URL(path, import.meta.url), "utf8")));
const source = files.join("\n");

test("demand-validation sections and exact hero copy exist", () => {
  for (const marker of [
    "출시 전 수요조사 · GenDerma First Wear Project",
    "아기의 피부에 처음 닿는 옷,\\n소재부터 신중하게",
    "출산 선물은 특별해야 하지만",
    "그래서 ‘첫 옷’의 기준부터 다시 고민합니다",
    "이런 분의 의견을 기다립니다",
    "예쁜 설명보다",
    "현재 검토 중인",
    "EARLY-BIRD PRICE TEST",
    "1분만 투자해",
    "자주 묻는 질문",
  ]) assert.ok(source.includes(marker), `missing content marker: ${marker}`);
});

test("price experiment is stable and supports forced variants", () => {
  for (const marker of [
    "priceVariantA: 89_000",
    "priceVariantB: 119_000",
    'params.get("variant")',
    "genderma_price_variant_v1",
    "crypto.getRandomValues",
    "displayedPrice",
  ]) assert.ok(source.includes(marker), `missing experiment marker: ${marker}`);
});

test("three-step form includes required fields, consent split and completion route", () => {
  for (const field of [
    "relationToBaby",
    "purchasePurpose",
    "purchaseTiming",
    "priceIntent",
    "mostAttractivePoint",
    "biggestConcern",
    "contactMethod",
    "contactValue",
    "interviewOptIn",
    "marketingOptIn",
    "freeText",
    "privacyConsent",
  ]) assert.ok(source.includes(field), `missing form field: ${field}`);
  assert.ok(source.includes("STEP {step + 1}"));
  assert.ok(source.includes("/thank-you?"));
  assert.ok(source.includes('name="website"'));
  assert.ok(source.includes("submitting"));
});

test("all required analytics events are defined without contact payloads", () => {
  for (const event of [
    "landing_view",
    "hero_cta_click",
    "secondary_cta_click",
    "scroll_50",
    "scroll_90",
    "price_section_view",
    "price_intent_select",
    "lead_form_start",
    "lead_form_step_complete",
    "lead_form_submit",
    "lead_form_error",
    "interview_opt_in",
    "thank_you_view",
    "share_click",
  ]) assert.ok(files[7].includes(`"${event}"`), `missing analytics event: ${event}`);
  assert.doesNotMatch(files[1], /track\([^)]*(?:contact|freeText)/s);
  assert.doesNotMatch(files[0], /track\([^)]*(?:contactValue|freeText)/s);
});

test("UTM, referrer and anonymous identifiers are persisted with submissions", () => {
  for (const marker of [
    "genderma_first_touch_v1",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "referrer",
    "anonymous_id",
    "session_id",
  ]) assert.ok(source.includes(marker), `missing attribution marker: ${marker}`);
});

test("server validates price, enums, contact, consent and qualification", () => {
  for (const marker of [
    "expectedPrice",
    "emailPattern",
    "phonePattern",
    "privacyConsent !== true",
    "purchaseSoon",
    "hasPurchaseTarget",
    "acceptsPrice",
    "qualifiedLead",
    "validation_leads_campaign_anonymous_unique",
    "submission_limits",
  ]) assert.ok(source.includes(marker), `missing server guard: ${marker}`);
});

test("FAQ, disclaimer, privacy link and company contact are present", () => {
  assert.equal((files[2].match(/\n      q: /g) || []).length, 6);
  for (const marker of ["개인정보 처리 안내", 'href="/privacy"', "614-81-08057", "genderma@naver.com", "본 페이지는 개발 중인 제품의 수요를 확인"]) {
    assert.ok(source.includes(marker), `missing disclosure marker: ${marker}`);
  }
});

test("prohibited medical marketing claims are absent", () => {
  const prohibited = [
    ["아토피", "치료"],
    ["아토피", "완화"],
    ["아토피", "예방"],
    ["피부염", "개선"],
    ["염증", "감소"],
    ["염증", "완화"],
    ["가려움", "치료"],
    ["세균", "사멸"],
    ["감염", "예방", "보장"],
    ["상처", "치유"],
    ["의사가", "처방하는", "옷"],
    ["입기만", "하면", "피부가", "좋아진다"],
    ["임상적으로", "입증"],
    ["메디컬", "그레이드"],
    ["의학적으로", "안전"],
    ["저자극", "보장"],
  ].map((parts) => parts.join(" "));
  for (const phrase of prohibited) assert.ok(!source.includes(phrase), `prohibited phrase found: ${phrase}`);
});

test("no obvious secret values are committed", () => {
  assert.doesNotMatch(source, /(?:sk-|AIza|ghp_)[A-Za-z0-9_-]{16,}/);
  assert.ok(!source.includes("SITES_BYPASS_TOKEN="));
});
