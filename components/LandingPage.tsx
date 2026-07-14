"use client";
/* eslint-disable @next/next/no-img-element -- local generated asset is intentionally served without the unavailable preview optimizer */

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { siteContent } from "@/content/site-content";
import { getAttribution, track } from "@/lib/analytics";

const questions = [
  { label: "아기 옷을 고를 때 가장 먼저 확인하는 것은 무엇인가요?", options: ["소재 정보", "촉감", "봉제와 라벨", "디자인", "가격"] },
  { label: "현재 아기 옷에서 가장 자주 느끼는 불편은 무엇인가요?", options: ["거친 시접이나 라벨", "입히고 벗기기 어려움", "세탁 후 변형", "정보 부족", "특별한 불편 없음"] },
  { label: "제품 정보를 어디까지 확인하고 싶으신가요?", options: ["소재 혼용률", "시험 항목과 결과", "봉제 방식", "생산 과정", "위 항목 모두"] },
  { label: "아기의 현재 월령은 어떻게 되나요?", options: ["출산 전", "0–3개월", "4–6개월", "7–12개월", "13개월 이상"] },
  { label: "젠더마에서 가장 기대하는 점을 자유롭게 적어주세요.", options: [] },
] as const;

type FormStatus = { type: "idle" | "error" | "success"; message: string };

async function submitPayload(payload: Record<string, unknown>) {
  const response = await fetch("/api/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const result = await response.json() as { ok: boolean; message: string };
  if (!response.ok || !result.ok) throw new Error(result.message);
  return result;
}

function LaunchForm() {
  const loadedAt = useRef(0);
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => { loadedAt.current = Date.now(); }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    setSubmitting(true);
    setStatus({ type: "idle", message: "" });
    try {
      const result = await submitPayload({ kind: "lead", email: data.get("email"), consent: data.get("consent") === "on", website: data.get("website"), loadedAt: loadedAt.current, attribution: getAttribution() });
      track("lead_submit", { form: "launch" });
      setStatus({ type: "success", message: result.message });
      form.reset();
      loadedAt.current = Date.now();
    } catch (error) {
      setStatus({ type: "error", message: error instanceof Error ? error.message : "제출하지 못했습니다." });
    } finally { setSubmitting(false); }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label className="field-label" htmlFor="launch-email">이메일</label>
        <input id="launch-email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" maxLength={160} required />
      </div>
      <div className="hp" aria-hidden="true"><label htmlFor="launch-website">웹사이트</label><input id="launch-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <label className="checkline"><input type="checkbox" name="consent" required /> <span><Link href="/privacy">개인정보 수집 및 이용</Link>에 동의합니다. (필수)</span></label>
      <button className="button" type="submit" disabled={submitting}>{submitting ? "신청 중…" : "출시 알림 신청"}</button>
      <p className="fineprint">출시 소식과 제품 개발 주요 업데이트만 보내드립니다. 언제든 수신을 거부할 수 있습니다.</p>
      {status.type !== "idle" && <p className="form-message" role={status.type === "error" ? "alert" : "status"}>{status.message}</p>}
    </form>
  );
}

function SurveyForm() {
  const loadedAt = useRef(0);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(5).fill(""));
  const [interview, setInterview] = useState(false);
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const started = useRef(false);
  useEffect(() => { loadedAt.current = Date.now(); }, []);

  function updateAnswer(value: string) {
    const next = [...answers]; next[step] = value; setAnswers(next);
    if (!started.current) { track("survey_start"); started.current = true; }
  }
  function next() {
    if (!answers[step].trim()) { setStatus({ type: "error", message: "답변을 선택하거나 입력해 주세요." }); return; }
    setStatus({ type: "idle", message: "" }); setStep((value) => Math.min(4, value + 1));
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (answers.some((answer) => !answer.trim())) { setStatus({ type: "error", message: "5개 문항에 모두 답해 주세요." }); return; }
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    setSubmitting(true);
    try {
      const result = await submitPayload({ kind: "survey", answers, interviewOptIn: interview, contactEmail: data.get("contactEmail"), consent: data.get("surveyConsent") === "on", website: data.get("website"), loadedAt: loadedAt.current, attribution: getAttribution() });
      track("survey_complete");
      if (interview) track("interview_opt_in");
      setStatus({ type: "success", message: result.message });
    } catch (error) { setStatus({ type: "error", message: error instanceof Error ? error.message : "제출하지 못했습니다." }); }
    finally { setSubmitting(false); }
  }

  const question = questions[step];
  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <div className="progress" aria-label={`설문 진행 ${step + 1}/5`}><span style={{ width: `${(step + 1) * 20}%` }} /></div>
      <fieldset className="question">
        <legend>{step + 1}. {question.label}</legend>
        {question.options.length ? <div className="option-list">{question.options.map((option) => <label className="option" key={option}><input type="radio" name={`question-${step}`} value={option} checked={answers[step] === option} onChange={() => updateAnswer(option)} /> <span>{option}</span></label>)}</div> : <div className="field"><label className="field-label" htmlFor="free-answer">답변</label><textarea id="free-answer" maxLength={500} value={answers[step]} onChange={(event) => updateAnswer(event.target.value)} placeholder="제품을 선택할 때 바라는 점을 들려주세요." /></div>}
      </fieldset>
      {step === 4 && <>
        <label className="checkline"><input type="checkbox" checked={interview} onChange={(event) => setInterview(event.target.checked)} /> <span>제품 개발 인터뷰 참여를 희망합니다. (선택)</span></label>
        {interview && <><div className="field"><label className="field-label" htmlFor="interview-email">연락받을 이메일</label><input id="interview-email" name="contactEmail" type="email" autoComplete="email" required={interview} /></div><label className="checkline"><input type="checkbox" name="surveyConsent" required={interview} /> <span><Link href="/privacy">개인정보 수집 및 이용</Link>에 동의합니다. (인터뷰 신청 시 필수)</span></label></>}
      </>}
      <div className="hp" aria-hidden="true"><label htmlFor="survey-website">웹사이트</label><input id="survey-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="form-actions">
        <button className="button secondary" type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>이전</button>
        {step < 4 ? <button className="button" type="button" onClick={next}>다음</button> : <button className="button" type="submit" disabled={submitting}>{submitting ? "제출 중…" : "설문 제출"}</button>}
      </div>
      {status.type !== "idle" && <p className="form-message" role={status.type === "error" ? "alert" : "status"}>{status.message}</p>}
    </form>
  );
}

export function LandingPage() {
  useEffect(() => { track("page_view"); }, []);
  const c = siteContent;
  return <>
    <a className="skip-link" href="#main">본문으로 바로가기</a>
    <header className="site-header"><nav className="nav container" aria-label="주요 메뉴"><a className="brand" href="#top">{c.brand.name}<small>{c.brand.english}</small></a><div className="nav-links"><a href="#specialist">전문의 참여</a><a href="#review-records">검토기록</a><a href="#records">개발 기록</a><a href="#faq">FAQ</a><a className="nav-cta" href="#launch" onClick={() => track("launch_cta_click", { placement: "header" })}>출시 알림</a></div></nav></header>
    <main id="main">
      <section className="hero" id="top"><div className="hero-grid"><div className="hero-copy"><p className="eyebrow">{c.hero.eyebrow}</p><h1>아기의 첫 옷,<br />피부에 닿는<br />기준부터.</h1><p className="hero-differentiator">{c.hero.differentiator}</p><p className="hero-desc">{c.hero.description}</p><div className="hero-actions"><a className="button" href="#launch" onClick={() => track("launch_cta_click", { placement: "hero" })}>출시 알림 받기</a><a className="button secondary" href="#specialist">전문의 검토 과정 보기</a></div><p className="hero-note">출시 전 개발 단계 · 결제 및 회원가입 없음</p></div><div className="hero-media"><img src="/images/development-sample.png" alt="아이보리색 배냇옷 개발 샘플과 원단, 봉제실" fetchPriority="high" /><span className="sample-badge">개발 중 이미지</span></div></div></section>
      <div className="intro-strip"><div className="intro-inner container"><strong>이름을 빌리는 참여가 아닌,<br />제품별로 남는 검토</strong><p>전문의가 무엇을 보았고 어떤 의견이 제품에 반영됐는지, 확인한 자료와 다음 검토 일정까지 기록합니다.</p></div></div>
      <section className="section specialist-reason" id="specialist" aria-labelledby="specialist-title"><div className="container specialist-reason-grid"><div className="specialist-photo"><img src="/images/dermatologist-review.png" alt="피부과전문의가 디자인 작업실에서 배냇옷 샘플의 봉제선과 소재자료를 검토하는 장면" /><span className="sample-badge">개발 과정 연출 이미지</span></div><div className="section-head specialist-copy"><p className="eyebrow">DERMATOLOGIST IN PRODUCT PLANNING</p><h2 id="specialist-title">피부과전문의가<br />제품기획에 참여하는 이유</h2><h3>{c.specialist.why.title}</h3><p className="section-lead">{c.specialist.why.description}</p><p className="specialist-note">{c.specialist.why.note}</p></div></div></section>
      <section className="section review-scope" aria-labelledby="review-scope-title"><div className="container"><div className="section-head"><p className="eyebrow">SEVEN REVIEW POINTS</p><h2 id="review-scope-title">전문의가 살펴보는<br />7가지 항목</h2><p className="section-lead">제품기획부터 출시 후 의견 검토까지, 같은 기준을 제품별 기록으로 이어갑니다.</p></div><ol className="review-item-grid">{c.specialist.reviewItems.map((item, index) => <li className="review-item" key={item.title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{item.title}</h3><p>{item.description}</p></div></li>)}</ol></div></section>
      <section className="section review-records" id="review-records" aria-labelledby="review-records-title"><div className="container"><div className="section-head"><p className="eyebrow">PRODUCT REVIEW LOG</p><h2 id="review-records-title">제품별 검토기록</h2><p className="section-lead">검토 결과만 요약하지 않고, 담당자·범위·근거·보완사항과 다음 일정을 함께 공개합니다.</p></div><div className="status-legend" aria-label="검토 상태 단계">{c.reviewStatuses.map((status) => <span key={status}>{status}</span>)}</div>{c.productReviews.map((record) => <article className="review-record" key={record.product_id} onClick={() => track("development_post_view", { post: record.product_id })}><div className="record-summary"><div><p className="record-id"><span>product_id</span>{record.product_id}</p><p className="record-name-label">product_name</p><h3>{record.product_name}</h3></div><span className="status-badge"><span className="sr-only">review_status: </span>{record.review_status}</span></div><dl className="review-meta"><div><dt>reviewer_name</dt><dd>{record.reviewer_name}</dd></div><div><dt>reviewer_role</dt><dd>{record.reviewer_role}</dd></div><div><dt>review_date</dt><dd>{record.review_date}</dd></div><div><dt>next_review_date</dt><dd>{record.next_review_date}</dd></div></dl><div className="review-detail-grid"><div><h4>review_scope</h4><ul>{record.review_scope.map((item) => <li key={item}>{item}</li>)}</ul></div><div><h4>issues_found</h4><ul>{record.issues_found.map((item) => <li key={item}>{item}</li>)}</ul></div><div><h4>changes_made</h4><ul>{record.changes_made.map((item) => <li key={item}>{item}</li>)}</ul></div><div><h4>evidence_reviewed</h4><ul>{record.evidence_reviewed.map((item) => <li key={item}>{item}</li>)}</ul></div></div></article>)}</div></section>
      <section className="section sample-changes" aria-labelledby="sample-changes-title"><div className="container"><div className="section-head"><p className="eyebrow">BEFORE &amp; AFTER REVIEW</p><h2 id="sample-changes-title">샘플 검토 전후의<br />변경사항</h2><p className="section-lead">수정의 방향과 현재 상태를 함께 표시합니다. 개발 과정에서 내용은 다시 바뀔 수 있습니다.</p></div><div className="change-list">{c.sampleChanges.map((change) => <article className="change-row" key={change.area}><div className="change-area"><h3>{change.area}</h3><span className="status-badge muted">{change.status}</span></div><div><span className="change-label">검토 전</span><p>{change.before}</p></div><div><span className="change-label">검토 후</span><p>{change.after}</p></div></article>)}</div></div></section>
      <section className="section specialist-profile" aria-labelledby="specialist-profile-title"><div className="container profile-grid"><div className="profile-card"><p className="eyebrow">WHO REVIEWS</p><div className="profile-monogram" aria-hidden="true">DR</div><h2 id="specialist-profile-title">피부과전문의 소개와<br />실제 담당 범위</h2><p className="profile-name">{c.specialist.profile.name}</p><p className="profile-role">{c.specialist.profile.role}<br /><span>{c.specialist.profile.companyTitle}</span></p><p>{c.specialist.profile.description}</p><p className="fineprint">{c.specialist.profile.disclosure}</p></div><div className="limits-card"><p className="eyebrow">MEANING &amp; LIMITS</p><h2>전문의 검토의<br />의미와 한계</h2><ul>{c.specialist.limits.map((item) => <li key={item}>{item}</li>)}</ul><div className="limit-notice"><strong>반드시 확인해 주세요</strong><p>전문의 검토는 질병에 대한 치료효과를 보증하지 않으며, 개인을 대상으로 한 진료나 처방을 대신하지 않습니다.</p></div></div></div></section>
      <section className="section problem" aria-labelledby="problem-title"><div className="container problem-grid"><div className="section-head"><p className="eyebrow">WHY GENDERMA</p><h2 id="problem-title">매일 닿는 옷인데,<br />알기 어려운 것이 많았습니다.</h2><p className="section-lead">막연한 불안 대신 비교할 수 있는 기준을 만들고자 합니다.</p></div><div className="problem-list">{c.problems.map((item, index) => <article className="problem-item" key={item.title}><span>0{index + 1}</span><div><h3>{item.title}</h3><p>{item.description}</p></div></article>)}</div></div></section>
      <section className="section principles" id="principles" aria-labelledby="principles-title"><div className="container"><div className="section-head"><p className="eyebrow">THREE PRINCIPLES</p><h2 id="principles-title">제품을 개발하는<br />세 가지 원칙</h2><p className="section-lead">결과만큼 선택의 이유와 확인 과정을 중요하게 생각합니다.</p></div><div className="principle-grid">{c.principles.map((item, index) => <article className="principle" key={item.title}><span className="num">0{index + 1}</span><h3>{item.title}</h3><p>{item.description}</p></article>)}</div></div></section>
      <section className="section records" id="records" aria-labelledby="records-title"><div className="container"><div className="section-head"><p className="eyebrow">DEVELOPMENT NOTES</p><h2 id="records-title">만드는 과정을<br />기록합니다.</h2><p className="section-lead">완성된 이야기뿐 아니라 비교하고 수정하는 과정도 공개합니다.</p></div><div className="record-grid"><a href="#record-note" className="record-card featured" onClick={() => track("development_post_view", { post: c.records[0].title })}><time>{c.records[0].date}</time><h3>{c.records[0].title}</h3><p>{c.records[0].description}</p></a><div className="record-stack">{c.records.slice(1).map((record) => <a href="#record-note" className="record-card" key={record.title} onClick={() => track("development_post_view", { post: record.title })}><time>{record.date}</time><h3>{record.title}</h3><p>{record.description}</p></a>)}</div></div><p className="fineprint" id="record-note">개발 기록의 제품 구성과 사양은 최종 출시 전 변경될 수 있습니다.</p></div></section>
      <section className="section" aria-labelledby="transparency-title"><div className="container transparency-grid"><div className="section-head"><p className="eyebrow">OUR DISCLOSURE STANDARD</p><h2 id="transparency-title">자료의 범위와<br />한계를 함께 밝힙니다.</h2></div><div><p className="section-lead">시험 결과를 제품 전체의 효과처럼 넓혀 말하지 않습니다. 확인된 대상과 조건, 적용 범위를 구분해 전달합니다.</p><div className="disclosure"><h3>공개 원칙</h3><ul><li>소재 혼용률과 공급 정보는 확인된 기준으로 표시합니다.</li><li>시험 기관, 시험 항목, 시료와 조건을 함께 공개합니다.</li><li>시험 결과와 실제 사용 환경의 차이를 설명합니다.</li><li>확정 전 정보와 개발 중 이미지는 눈에 띄게 구분합니다.</li><li>인체에 대한 효능으로 오해할 수 있는 표현을 사용하지 않습니다.</li></ul></div></div></div></section>
      <section className="section form-zone" id="survey" aria-labelledby="survey-title"><div className="container form-shell"><div className="section-head"><p className="eyebrow">5-MINUTE SURVEY</p><h2 id="survey-title">다섯 개의 질문으로<br />함께 만들어 주세요.</h2><p className="section-lead">약 2분이 걸립니다. 응답은 제품의 우선순위와 정보 공개 방식을 정하는 데 활용됩니다.</p></div><SurveyForm /></div></section>
      <section className="section launch" id="launch" aria-labelledby="launch-title"><div className="container launch-grid"><div className="section-head"><p className="eyebrow">BE THE FIRST TO KNOW</p><h2 id="launch-title">첫 소식을<br />가장 먼저 전할게요.</h2><p className="section-lead">출시 일정과 제품 구성이 확정되면 이메일로 알려드립니다.</p></div><LaunchForm /></div></section>
      <section className="section" id="faq" aria-labelledby="faq-title"><div className="container"><div className="section-head"><p className="eyebrow">FAQ</p><h2 id="faq-title">자주 묻는 질문</h2></div><div className="faq-list">{c.faqs.map((item) => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div></div></section>
    </main>
    <footer className="site-footer"><div className="container"><div className="footer-grid"><div><a className="brand" href="#top">{c.brand.name}<small>{c.brand.english}</small></a><p>{c.brand.tagline}</p></div><div className="footer-meta"><strong>{c.company.name}</strong><p>대표자: {c.company.representative}<br />사업장: {c.company.address}<br />문의: <a href={`mailto:${c.company.email}`}>{c.company.email}</a></p></div></div><div className="footer-links"><Link href="/privacy">개인정보 처리 안내</Link><a href={`mailto:${c.company.email}`}>문의하기</a><a href="#records">개발 기록</a></div><p className="copyright">© 2026 GenDerma. 제품 구성과 사양은 개발 과정에서 변경될 수 있습니다.</p></div></footer>
  </>;
}
