import { siteContent } from "@/content/site-content";
import { ensureSchema, getD1 } from "@/db/client";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^01[016789][-\s]?\d{3,4}[-\s]?\d{4}$/;
const allowedAttribution = new Set(["utm_source", "utm_medium", "utm_campaign", "utm_content", "referrer"]);

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function cleanText(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanAttribution(value: unknown) {
  if (!value || typeof value !== "object") return {} as Record<string, string>;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, item]) => allowedAttribution.has(key) && typeof item === "string")
      .map(([key, item]) => [key, cleanText(item, key === "referrer" ? 500 : 180)])
      .filter(([, item]) => item),
  ) as Record<string, string>;
}

function legacyAttribution(value: unknown) {
  return JSON.stringify(cleanAttribution(value));
}

function isAllowed(value: string, options: readonly string[]) {
  return options.includes(value);
}

async function fingerprint(request: Request) {
  const raw = `${request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local"}:${process.env.SUBMISSION_HASH_SALT || "local-preview"}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function checkRateLimit(db: D1Database, fp: string, kind: string) {
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const limited = await db
    .prepare("SELECT COUNT(*) AS count FROM submission_limits WHERE fingerprint = ? AND kind = ? AND created_at >= ?")
    .bind(fp, kind, since)
    .first<{ count: number }>();
  return (limited?.count || 0) >= 5;
}

async function recordSubmission(db: D1Database, fp: string, kind: string, createdAt: string) {
  await db.prepare("INSERT INTO submission_limits (fingerprint, kind, created_at) VALUES (?, ?, ?)").bind(fp, kind, createdAt).run();
}

async function saveValidationLead(body: Record<string, unknown>, db: D1Database, fp: string) {
  const options = siteContent.formOptions;
  const anonymousId = cleanText(body.anonymousId, 80);
  const sessionId = cleanText(body.sessionId, 80);
  const priceVariant = cleanText(body.priceVariant, 1);
  const relationToBaby = cleanText(body.relationToBaby, 40);
  const purchasePurpose = cleanText(body.purchasePurpose, 40);
  const purchaseTiming = cleanText(body.purchaseTiming, 40);
  const priceIntent = cleanText(body.priceIntent, 60);
  const mostAttractivePoint = cleanText(body.mostAttractivePoint, 80);
  const biggestConcern = cleanText(body.biggestConcern, 80);
  const contactMethod = cleanText(body.contactMethod, 20);
  const contactValue = cleanText(body.contactValue, 160);
  const freeText = cleanText(body.freeText, 500);
  const interviewOptIn = body.interviewOptIn === true;
  const marketingOptIn = body.marketingOptIn === true;

  if (
    !anonymousId || !sessionId ||
    !["a", "b"].includes(priceVariant) ||
    !isAllowed(relationToBaby, options.relationToBaby) ||
    !isAllowed(purchasePurpose, options.purchasePurpose) ||
    !isAllowed(purchaseTiming, options.purchaseTiming) ||
    !isAllowed(priceIntent, options.priceIntent) ||
    !isAllowed(mostAttractivePoint, options.mostAttractivePoint) ||
    !isAllowed(biggestConcern, options.biggestConcern) ||
    !isAllowed(contactMethod, options.contactMethod) ||
    body.privacyConsent !== true
  ) {
    return json({ ok: false, message: "필수 응답과 개인정보 동의를 확인해 주세요." }, 400);
  }

  if (
    (contactMethod === "이메일" && !emailPattern.test(contactValue)) ||
    (contactMethod === "휴대전화" && !phonePattern.test(contactValue))
  ) {
    return json({ ok: false, message: "선택한 연락 방법에 맞는 연락처를 입력해 주세요." }, 400);
  }

  const expectedPrice = priceVariant === "a" ? siteContent.priceVariantA : siteContent.priceVariantB;
  if (Number(body.displayedPrice) !== expectedPrice) {
    return json({ ok: false, message: "표시 가격을 다시 확인해 주세요." }, 400);
  }

  const existing = await db
    .prepare("SELECT qualified_lead FROM validation_leads WHERE campaign_name = ? AND anonymous_id = ?")
    .bind(siteContent.campaignName, anonymousId)
    .first<{ qualified_lead: number }>();
  if (existing) {
    return json({ ok: true, duplicate: true, qualifiedLead: existing.qualified_lead === 1, message: "이미 접수된 의견입니다." });
  }

  if (await checkRateLimit(db, fp, "validation_lead")) {
    return json({ ok: false, message: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." }, 429);
  }

  const purchaseSoon = ["1개월 이내", "3개월 이내", "6개월 이내"].includes(purchaseTiming);
  const hasPurchaseTarget = purchasePurpose !== "아직 미정";
  const acceptsPrice = ["적극 고려", "구성 확인 후 고려"].includes(priceIntent);
  const qualifiedLead = purchaseSoon && hasPurchaseTarget && acceptsPrice && Boolean(contactValue);
  const createdAt = new Date().toISOString();
  const attribution = cleanAttribution(body.attribution);

  await db.prepare(`
    INSERT INTO validation_leads (
      id, created_at, campaign_name, anonymous_id, session_id, price_variant, displayed_price,
      utm_source, utm_medium, utm_campaign, utm_content, referrer,
      relation_to_baby, purchase_purpose, purchase_timing, price_intent,
      most_attractive_point, biggest_concern, interview_opt_in, marketing_opt_in,
      contact_method, contact_value, free_text, privacy_consent_at, qualified_lead
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    crypto.randomUUID(),
    createdAt,
    siteContent.campaignName,
    anonymousId,
    sessionId,
    priceVariant,
    expectedPrice,
    attribution.utm_source || null,
    attribution.utm_medium || null,
    attribution.utm_campaign || null,
    attribution.utm_content || null,
    attribution.referrer || null,
    relationToBaby,
    purchasePurpose,
    purchaseTiming,
    priceIntent,
    mostAttractivePoint,
    biggestConcern,
    interviewOptIn ? 1 : 0,
    marketingOptIn ? 1 : 0,
    contactMethod,
    contactValue,
    freeText || null,
    createdAt,
    qualifiedLead ? 1 : 0,
  ).run();
  await recordSubmission(db, fp, "validation_lead", createdAt);
  return json({ ok: true, qualifiedLead, message: "의견이 접수되었습니다." });
}

export async function POST(request: Request) {
  try {
    const proxyBase = process.env.SITES_BACKEND_URL;
    const proxyToken = process.env.SITES_BYPASS_TOKEN;
    if (proxyBase && proxyToken) {
      const upstream = await fetch(`${proxyBase.replace(/\/$/, "")}/api/submit`, {
        method: "POST",
        headers: {
          "Content-Type": request.headers.get("content-type") || "application/json",
          "OAI-Sites-Authorization": `Bearer ${proxyToken}`,
          "X-Forwarded-For": request.headers.get("x-forwarded-for") || "vercel-preview",
        },
        body: await request.text(),
      });
      return new Response(upstream.body, {
        status: upstream.status,
        headers: {
          "Content-Type": upstream.headers.get("content-type") || "application/json",
          "Cache-Control": "no-store",
        },
      });
    }

    const body = await request.json() as Record<string, unknown>;
    if (body.website) return json({ ok: true });
    const loadedAt = Number(body.loadedAt);
    if (!Number.isFinite(loadedAt) || Date.now() - loadedAt < 1_800 || Date.now() - loadedAt > 86_400_000) {
      return json({ ok: false, message: "잠시 후 다시 시도해 주세요." }, 429);
    }

    const kind =
      body.kind === "validation_lead" ? "validation_lead" :
      body.kind === "survey" ? "survey" :
      body.kind === "lead" ? "lead" :
      null;
    if (!kind) return json({ ok: false, message: "올바르지 않은 요청입니다." }, 400);

    const db = getD1();
    await ensureSchema(db);
    const fp = await fingerprint(request);
    if (kind === "validation_lead") return saveValidationLead(body, db, fp);
    if (await checkRateLimit(db, fp, kind)) {
      return json({ ok: false, message: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." }, 429);
    }

    const now = new Date().toISOString();
    const attribution = legacyAttribution(body.attribution);
    if (kind === "lead") {
      const email = cleanText(body.email, 160);
      if (!emailPattern.test(email) || body.consent !== true) {
        return json({ ok: false, message: "이메일과 개인정보 수집 동의를 확인해 주세요." }, 400);
      }
      await db.prepare("INSERT OR IGNORE INTO leads (email, email_normalized, consent_at, attribution, created_at) VALUES (?, ?, ?, ?, ?)").bind(email, email.toLowerCase(), now, attribution, now).run();
      await recordSubmission(db, fp, kind, now);
      return json({ ok: true, message: "출시 알림 신청이 완료되었습니다." });
    }

    const answers = Array.isArray(body.answers) ? body.answers.map((answer) => cleanText(answer, 500)).slice(0, 5) : [];
    if (answers.length !== 5 || answers.some((answer) => !answer)) {
      return json({ ok: false, message: "5개 문항에 모두 답해 주세요." }, 400);
    }
    const optIn = body.interviewOptIn === true;
    const contactEmail = cleanText(body.contactEmail, 160);
    if (optIn && (!emailPattern.test(contactEmail) || body.consent !== true)) {
      return json({ ok: false, message: "인터뷰 참여를 위해 이메일과 동의를 확인해 주세요." }, 400);
    }
    await db.prepare("INSERT INTO surveys (answers, interview_opt_in, contact_email, consent_at, attribution, created_at) VALUES (?, ?, ?, ?, ?, ?)").bind(JSON.stringify(answers), optIn ? 1 : 0, optIn ? contactEmail : null, optIn ? now : null, attribution, now).run();
    await recordSubmission(db, fp, kind, now);
    return json({ ok: true, message: "설문 참여가 완료되었습니다. 소중한 의견 감사합니다." });
  } catch (error) {
    console.error("submission_failed", error instanceof Error ? error.message : "unknown");
    return json({ ok: false, message: "지금은 제출할 수 없습니다. 잠시 후 다시 시도해 주세요." }, 500);
  }
}
