import { ensureSchema, getD1 } from "@/db/client";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const allowedUtm = new Set(["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "message"]);

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function cleanAttribution(value: unknown) {
  if (!value || typeof value !== "object") return "{}";
  const clean = Object.fromEntries(Object.entries(value).filter(([key, val]) => allowedUtm.has(key) && typeof val === "string").map(([key, val]) => [key, String(val).slice(0, 180)]));
  return JSON.stringify(clean);
}

async function fingerprint(request: Request) {
  const raw = `${request.headers.get("cf-connecting-ip") || "local"}:${process.env.SUBMISSION_HASH_SALT || "local-preview"}`;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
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
        headers: { "Content-Type": upstream.headers.get("content-type") || "application/json", "Cache-Control": "no-store" },
      });
    }
    const body = await request.json() as Record<string, unknown>;
    if (body.website) return json({ ok: true });
    const loadedAt = Number(body.loadedAt);
    if (!Number.isFinite(loadedAt) || Date.now() - loadedAt < 1800 || Date.now() - loadedAt > 86_400_000) return json({ ok: false, message: "잠시 후 다시 시도해 주세요." }, 429);

    const kind = body.kind === "survey" ? "survey" : body.kind === "lead" ? "lead" : null;
    if (!kind) return json({ ok: false, message: "올바르지 않은 요청입니다." }, 400);
    const db = getD1();
    await ensureSchema(db);
    const fp = await fingerprint(request);
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const limited = await db.prepare("SELECT COUNT(*) AS count FROM submission_limits WHERE fingerprint = ? AND kind = ? AND created_at >= ?").bind(fp, kind, since).first<{ count: number }>();
    if ((limited?.count || 0) >= 5) return json({ ok: false, message: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." }, 429);

    const now = new Date().toISOString();
    const attribution = cleanAttribution(body.attribution);
    if (kind === "lead") {
      const email = String(body.email || "").trim();
      if (!emailPattern.test(email) || email.length > 160 || body.consent !== true) return json({ ok: false, message: "이메일과 개인정보 수집 동의를 확인해 주세요." }, 400);
      const normalized = email.toLowerCase();
      await db.prepare("INSERT OR IGNORE INTO leads (email, email_normalized, consent_at, attribution, created_at) VALUES (?, ?, ?, ?, ?)").bind(email, normalized, now, attribution, now).run();
      await db.prepare("INSERT INTO submission_limits (fingerprint, kind, created_at) VALUES (?, ?, ?)").bind(fp, kind, now).run();
      return json({ ok: true, message: "출시 알림 신청이 완료되었습니다." });
    }

    const answers = Array.isArray(body.answers) ? body.answers.map(String).slice(0, 5) : [];
    if (answers.length !== 5 || answers.some((answer) => !answer || answer.length > 500)) return json({ ok: false, message: "5개 문항에 모두 답해 주세요." }, 400);
    const optIn = body.interviewOptIn === true;
    const contactEmail = String(body.contactEmail || "").trim();
    if (optIn && (!emailPattern.test(contactEmail) || body.consent !== true)) return json({ ok: false, message: "인터뷰 참여를 위해 이메일과 동의를 확인해 주세요." }, 400);
    await db.prepare("INSERT INTO surveys (answers, interview_opt_in, contact_email, consent_at, attribution, created_at) VALUES (?, ?, ?, ?, ?, ?)").bind(JSON.stringify(answers), optIn ? 1 : 0, optIn ? contactEmail : null, optIn ? now : null, attribution, now).run();
    await db.prepare("INSERT INTO submission_limits (fingerprint, kind, created_at) VALUES (?, ?, ?)").bind(fp, kind, now).run();
    return json({ ok: true, message: "설문 참여가 완료되었습니다. 소중한 의견 감사합니다." });
  } catch (error) {
    console.error("submission_failed", error instanceof Error ? error.message : "unknown");
    return json({ ok: false, message: "지금은 제출할 수 없습니다. 잠시 후 다시 시도해 주세요." }, 500);
  }
}
