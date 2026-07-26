"use client";
/* eslint-disable @next/next/no-img-element -- generated project assets are served directly in both deployment targets */

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { getDisplayedPrice, PriceVariant, siteContent } from "@/content/site-content";
import {
  captureAttribution,
  getAttribution,
  getOrCreateAnonymousId,
  getOrCreateSessionId,
  track,
} from "@/lib/analytics";

const variantStorageKey = "genderma_price_variant_v1";

type FormValues = {
  relationToBaby: string;
  purchasePurpose: string;
  purchaseTiming: string;
  priceIntent: string;
  mostAttractivePoint: string;
  biggestConcern: string;
  contactMethod: string;
  contactValue: string;
  interviewOptIn: boolean;
  marketingOptIn: boolean;
  freeText: string;
  privacyConsent: boolean;
};

type FieldName = keyof FormValues;
type FormErrors = Partial<Record<FieldName | "form", string>>;

const initialValues: FormValues = {
  relationToBaby: "",
  purchasePurpose: "",
  purchaseTiming: "",
  priceIntent: "",
  mostAttractivePoint: "",
  biggestConcern: "",
  contactMethod: "이메일",
  contactValue: "",
  interviewOptIn: false,
  marketingOptIn: false,
  freeText: "",
  privacyConsent: false,
};

const stepFields: FieldName[][] = [
  ["relationToBaby", "purchasePurpose", "purchaseTiming"],
  ["priceIntent", "mostAttractivePoint", "biggestConcern"],
  ["contactMethod", "contactValue", "privacyConsent"],
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^01[016789][-\s]?\d{3,4}[-\s]?\d{4}$/;

function assignVariant(): PriceVariant {
  const params = new URLSearchParams(window.location.search);
  const forced = params.get("variant");
  if (forced === "a" || forced === "b") {
    window.localStorage.setItem(variantStorageKey, forced);
    return forced;
  }
  const stored = window.localStorage.getItem(variantStorageKey);
  if (stored === "a" || stored === "b") return stored;
  const assigned: PriceVariant = crypto.getRandomValues(new Uint8Array(1))[0] % 2 === 0 ? "a" : "b";
  window.localStorage.setItem(variantStorageKey, assigned);
  return assigned;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p className="field-error" id={id} role="alert">{message}</p>;
}

function RadioGroup({
  legend,
  name,
  value,
  options,
  error,
  onChange,
}: {
  legend: string;
  name: FieldName;
  value: string;
  options: readonly string[];
  error?: string;
  onChange: (name: FieldName, value: string | boolean) => void;
}) {
  const errorId = `${name}-error`;
  return (
    <fieldset className="question-group" aria-describedby={error ? errorId : undefined}>
      <legend>{legend} <span className="required-mark">필수</span></legend>
      <div className="choice-grid">
        {options.map((option) => (
          <label className="choice" key={option}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(name, option)}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}

function ValidationForm({
  variant,
  displayedPrice,
}: {
  variant: PriceVariant;
  displayedPrice: number;
}) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const loadedAt = useRef(0);
  const started = useRef(false);
  const formTop = useRef<HTMLElement>(null);

  useEffect(() => {
    loadedAt.current = Date.now();
  }, []);

  function markStarted() {
    if (started.current) return;
    started.current = true;
    track("lead_form_start", { variant, ...getAttribution() });
  }

  function updateField(name: FieldName, value: string | boolean) {
    markStarted();
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined, form: undefined }));
    if (name === "interviewOptIn" && value === true) track("interview_opt_in", { variant });
    if (name === "priceIntent" && typeof value === "string") {
      track("price_intent_select", { variant, displayed_price: displayedPrice, answer: value });
    }
  }

  function validateFields(fields: FieldName[]) {
    const next: FormErrors = {};
    for (const field of fields) {
      if (field === "privacyConsent" && !values.privacyConsent) {
        next.privacyConsent = "개인정보 수집 및 이용 동의가 필요합니다.";
      } else if (typeof values[field] === "string" && !String(values[field]).trim()) {
        next[field] = "필수 항목을 선택하거나 입력해 주세요.";
      }
    }
    if (fields.includes("contactValue")) {
      const contact = values.contactValue.trim();
      if (values.contactMethod === "이메일" && contact && !emailPattern.test(contact)) {
        next.contactValue = "이메일 형식을 확인해 주세요.";
      }
      if (values.contactMethod === "휴대전화" && contact && !phonePattern.test(contact)) {
        next.contactValue = "휴대전화 번호 형식을 확인해 주세요.";
      }
    }
    return next;
  }

  function nextStep() {
    const nextErrors = validateFields(stepFields[step]);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      const field = Object.keys(nextErrors)[0];
      track("lead_form_error", { error_type: "validation", field_name: field, non_sensitive_message: "필수 입력 확인" });
      return;
    }
    track("lead_form_step_complete", { step_number: step + 1 });
    setStep((current) => Math.min(2, current + 1));
    setErrors({});
    window.setTimeout(() => formTop.current?.focus(), 0);
  }

  function previousStep() {
    setStep((current) => Math.max(0, current - 1));
    setErrors({});
    window.setTimeout(() => formTop.current?.focus(), 0);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const nextErrors = validateFields(stepFields[2]);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      const field = Object.keys(nextErrors)[0];
      track("lead_form_error", { error_type: "validation", field_name: field, non_sensitive_message: "필수 입력 확인" });
      return;
    }

    const formData = new FormData(event.currentTarget);
    setSubmitting(true);
    setErrors({});
    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "validation_lead",
          ...values,
          website: formData.get("website"),
          loadedAt: loadedAt.current,
          anonymousId: getOrCreateAnonymousId(),
          sessionId: getOrCreateSessionId(),
          priceVariant: variant,
          displayedPrice,
          attribution: getAttribution(),
        }),
      });
      const result = await response.json() as { ok?: boolean; message?: string; qualifiedLead?: boolean };
      if (!response.ok || !result.ok) throw new Error(result.message || "제출하지 못했습니다.");

      track("lead_form_step_complete", { step_number: 3 });
      track("lead_form_submit", {
        variant,
        qualified_lead: Boolean(result.qualifiedLead),
        interview_opt_in: values.interviewOptIn,
        marketing_opt_in: values.marketingOptIn,
      });
      window.sessionStorage.setItem("genderma_interview_opt_in", values.interviewOptIn ? "1" : "0");
      const query = new URLSearchParams({
        variant,
        qualified: result.qualifiedLead ? "1" : "0",
        interview: values.interviewOptIn ? "1" : "0",
      });
      window.location.assign(`/thank-you?${query.toString()}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "지금은 제출할 수 없습니다. 입력 내용은 유지됩니다.";
      setErrors({ form: message });
      track("lead_form_error", {
        error_type: "server",
        field_name: "form",
        non_sensitive_message: "제출 실패",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const c = siteContent.formOptions;
  return (
    <form className="validation-form" onSubmit={handleSubmit} noValidate>
      <div className="form-progress">
        <div className="form-progress-copy">
          <strong tabIndex={-1} ref={formTop}>STEP {step + 1}</strong>
          <span>{step + 1} / 3</span>
        </div>
        <div className="progress-track" aria-label={`신청 진행 ${step + 1}/3`}>
          <span style={{ width: `${((step + 1) / 3) * 100}%` }} />
        </div>
      </div>

      {step === 0 && (
        <div className="form-step">
          <div className="form-step-heading">
            <p>선물을 준비하는 상황을 알려주세요.</p>
            <span>모든 문항 필수</span>
          </div>
          <RadioGroup legend="아기와의 관계" name="relationToBaby" value={values.relationToBaby} options={c.relationToBaby} error={errors.relationToBaby} onChange={updateField} />
          <RadioGroup legend="예상 구매 목적" name="purchasePurpose" value={values.purchasePurpose} options={c.purchasePurpose} error={errors.purchasePurpose} onChange={updateField} />
          <RadioGroup legend="예상 구매 시기" name="purchaseTiming" value={values.purchaseTiming} options={c.purchaseTiming} error={errors.purchaseTiming} onChange={updateField} />
        </div>
      )}

      {step === 1 && (
        <div className="form-step">
          <div className="form-step-heading">
            <p>가격과 구성에 대한 솔직한 생각을 들려주세요.</p>
            <span>현재 표시 가격 {displayedPrice.toLocaleString("ko-KR")}원</span>
          </div>
          <RadioGroup legend="노출된 가격에서의 구매 의향" name="priceIntent" value={values.priceIntent} options={c.priceIntent} error={errors.priceIntent} onChange={updateField} />
          <RadioGroup legend="가장 매력적인 요소" name="mostAttractivePoint" value={values.mostAttractivePoint} options={c.mostAttractivePoint} error={errors.mostAttractivePoint} onChange={updateField} />
          <RadioGroup legend="가장 걱정되는 요소" name="biggestConcern" value={values.biggestConcern} options={c.biggestConcern} error={errors.biggestConcern} onChange={updateField} />
        </div>
      )}

      {step === 2 && (
        <div className="form-step">
          <div className="form-step-heading">
            <p>의견 접수와 선택한 알림을 위한 연락처를 남겨주세요.</p>
            <span>인터뷰와 알림은 선택</span>
          </div>
          <fieldset className="question-group compact">
            <legend>연락 방법 <span className="required-mark">필수</span></legend>
            <div className="choice-grid two">
              {c.contactMethod.map((option) => (
                <label className="choice" key={option}>
                  <input type="radio" name="contactMethod" checked={values.contactMethod === option} onChange={() => updateField("contactMethod", option)} />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field">
            <label htmlFor="contact-value">
              {values.contactMethod === "이메일" ? "이메일" : "휴대전화 번호"} <span className="required-mark">필수</span>
            </label>
            <input
              id="contact-value"
              name="contactValue"
              type={values.contactMethod === "이메일" ? "email" : "tel"}
              inputMode={values.contactMethod === "이메일" ? "email" : "tel"}
              autoComplete={values.contactMethod === "이메일" ? "email" : "tel"}
              value={values.contactValue}
              onChange={(event) => updateField("contactValue", event.target.value)}
              placeholder={values.contactMethod === "이메일" ? "name@example.com" : "010-1234-5678"}
              maxLength={160}
              aria-describedby={errors.contactValue ? "contactValue-error" : undefined}
            />
            <FieldError id="contactValue-error" message={errors.contactValue} />
          </div>
          <div className="field">
            <label htmlFor="free-text">자유 의견 <span className="optional-mark">선택</span></label>
            <textarea
              id="free-text"
              name="freeText"
              value={values.freeText}
              onChange={(event) => updateField("freeText", event.target.value)}
              placeholder="이 제품을 구매하지 않게 만들 가장 큰 이유가 있다면 알려주세요."
              maxLength={500}
            />
            <p className="field-help">{values.freeText.length} / 500</p>
          </div>
          <div className="consent-box">
            <label className="checkline">
              <input type="checkbox" checked={values.interviewOptIn} onChange={(event) => updateField("interviewOptIn", event.target.checked)} />
              <span><strong>10분 인터뷰 참여 가능</strong> <small>선택 · 판매 권유 없이 구매 경험을 듣습니다.</small></span>
            </label>
            <label className="checkline">
              <input type="checkbox" checked={values.marketingOptIn} onChange={(event) => updateField("marketingOptIn", event.target.checked)} />
              <span><strong>출시·얼리버드 알림 수신</strong> <small>선택 · 개발 진행과 출시 소식을 안내합니다.</small></span>
            </label>
            <label className="checkline">
              <input
                type="checkbox"
                checked={values.privacyConsent}
                onChange={(event) => updateField("privacyConsent", event.target.checked)}
                aria-describedby={errors.privacyConsent ? "privacyConsent-error" : "privacy-summary"}
              />
              <span><strong><Link href="/privacy">개인정보 수집 및 이용</Link> 동의</strong> <small>필수</small></span>
            </label>
            <p className="privacy-summary" id="privacy-summary">
              목적: 수요조사 접수와 선택한 연락 · 항목: 설문 응답, 이메일 또는 휴대전화 · 보유: {siteContent.privacyRetentionPeriod}
            </p>
            <FieldError id="privacyConsent-error" message={errors.privacyConsent} />
          </div>
          <div className="honeypot" aria-hidden="true">
            <label htmlFor="website">웹사이트</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
        </div>
      )}

      <div className="form-actions">
        {step > 0 && <button className="button secondary" type="button" onClick={previousStep}>이전</button>}
        {step < 2 ? (
          <button className="button" type="button" onClick={nextStep}>다음 단계</button>
        ) : (
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? "의견을 보내는 중…" : siteContent.ctaLabels.submit}
          </button>
        )}
      </div>
      {errors.form && <p className="form-message" role="alert">{errors.form} 잠시 후 다시 시도해 주세요.</p>}
    </form>
  );
}

export function LandingPage() {
  const [variant, setVariant] = useState<PriceVariant | null>(null);
  const priceSection = useRef<HTMLElement>(null);
  const scrollEvents = useRef({ halfway: false, nearEnd: false, price: false });
  const c = siteContent;
  const displayedPrice = variant ? getDisplayedPrice(variant) : 0;

  useEffect(() => {
    const assigned = assignVariant();
    const timer = window.setTimeout(() => setVariant(assigned), 0);
    const attribution = captureAttribution();
    track("landing_view", {
      variant: assigned,
      ...attribution,
      referrer: attribution.referrer || document.referrer,
      device: window.innerWidth < 768 ? "mobile" : "desktop",
    });
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!variant) return;
    function onScroll() {
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (documentHeight <= 0) return;
      const progress = window.scrollY / documentHeight;
      if (progress >= 0.5 && !scrollEvents.current.halfway) {
        scrollEvents.current.halfway = true;
        track("scroll_50", { variant });
      }
      if (progress >= 0.9 && !scrollEvents.current.nearEnd) {
        scrollEvents.current.nearEnd = true;
        track("scroll_90", { variant });
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const node = priceSection.current;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting) && !scrollEvents.current.price) {
        scrollEvents.current.price = true;
        track("price_section_view", { variant, displayed_price: getDisplayedPrice(variant) });
      }
    }, { threshold: 0.35 });
    if (node) observer.observe(node);
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [variant]);

  function scrollToForm() {
    document.getElementById("validation-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function choosePriceIntent(answer: string) {
    if (!variant) return;
    track("price_intent_select", { variant, displayed_price: displayedPrice, answer });
    scrollToForm();
  }

  return (
    <>
      <a className="skip-link" href="#main">본문으로 바로가기</a>
      <header className="site-header">
        <nav className="nav container" aria-label="주요 메뉴">
          <a className="brand" href="#top">{c.brandName}<small>{c.brandNameEnglish}</small></a>
          <div className="nav-links">
            <a href="#principles">개발 원칙</a>
            <a href="#bundle">예상 구성</a>
            <a href="#faq">FAQ</a>
            <a
              className="nav-cta"
              href="#validation-form"
              onClick={() => track("hero_cta_click", { variant, cta_label: "상단 의견 남기기" })}
            >
              의견 남기기
            </a>
          </div>
        </nav>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">{c.heroCopy.eyebrow}</p>
              <h1>{c.heroCopy.title.split("\n").map((line) => <span key={line}>{line}</span>)}</h1>
              <p className="hero-desc">{c.heroCopy.description}</p>
              <div className="hero-actions">
                <a
                  className="button"
                  href="#validation-form"
                  onClick={() => track("hero_cta_click", { variant, cta_label: c.ctaLabels.primary })}
                >
                  {c.ctaLabels.primary}
                </a>
                <a
                  className="button secondary"
                  href="#principles"
                  onClick={() => track("secondary_cta_click", { variant, destination: "principles" })}
                >
                  {c.ctaLabels.secondary}
                </a>
              </div>
              <p className="hero-note">{c.heroCopy.trust}</p>
            </div>
            <figure className="hero-media">
              <img src="/images/development-sample.png" alt="아이보리색 신생아 옷과 원단, 봉제 디테일을 살펴보는 개발 중 콘셉트" width="1536" height="1024" fetchPriority="high" />
              <figcaption>{c.heroCopy.imageDisclosure}</figcaption>
            </figure>
          </div>
        </section>

        <section className="section problem" aria-labelledby="problem-title">
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">THE GIFT DILEMMA</p>
              <h2 id="problem-title">출산 선물은 특별해야 하지만,<br />실제로 잘 사용되어야 합니다</h2>
            </div>
            <div className="card-grid three">
              {c.problems.map((item, index) => (
                <article className="numbered-card" key={item.title}>
                  <span>0{index + 1}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section proposal" aria-labelledby="proposal-title">
          <div className="container split-layout">
            <figure className="planning-image">
              <img src="/images/product-planning-concept.jpg" alt="젠더마 제품기획 참여자 두 사람이 신생아 옷 샘플의 소재와 봉제선을 함께 살펴보는 콘셉트 장면" width="1600" height="1066" />
              <figcaption>제품기획 검토 장면을 표현한 개발 중 콘셉트 이미지입니다.</figcaption>
            </figure>
            <div className="section-head proposal-copy">
              <p className="eyebrow">GENDERMA’S PROPOSAL</p>
              <h2 id="proposal-title">그래서 ‘첫 옷’의 기준부터 다시 고민합니다</h2>
              <p className="section-lead preserve-lines">{c.proposal}</p>
              <div className="expert-note">
                <strong>피부과 전문의가 제품기획에 참여합니다.</strong>
                <p>소재 자료, 피부에 닿는 안쪽 구조, 세탁·사용 안내와 소비자 문구를 확인된 범위 안에서 살펴보고 기록합니다.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section audience" aria-labelledby="audience-title">
          <div className="container audience-layout">
            <div className="section-head">
              <p className="eyebrow">WHO WE’RE LISTENING TO</p>
              <h2 id="audience-title">이런 분의 의견을 기다립니다</h2>
              <p className="section-lead">아기와 부모가 실제 사용자라면, 이번 첫 검증의 중심은 선물을 고르고 결제하는 분입니다.</p>
            </div>
            <ul className="audience-list">
              {c.audiences.map((item, index) => <li key={item}><span>0{index + 1}</span>{item}</li>)}
            </ul>
          </div>
        </section>

        <section className="section principles" id="principles" aria-labelledby="principles-title">
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">DEVELOPMENT PRINCIPLES</p>
              <h2 id="principles-title">예쁜 설명보다,<br />확인 가능한 기준으로</h2>
            </div>
            <div className="card-grid four">
              {c.principles.map((item, index) => (
                <article className="principle-card" key={item.title}>
                  <span>0{index + 1}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section bundle" id="bundle" aria-labelledby="bundle-title">
          <div className="container bundle-layout">
            <div className="section-head">
              <p className="eyebrow">EXPECTED GIFT SET</p>
              <h2 id="bundle-title">현재 검토 중인<br />첫 옷 선물 구성</h2>
              <p className="development-label">개발 중 · 구성 후보</p>
            </div>
            <div>
              <ol className="bundle-list">
                {c.bundleCandidates.map((item, index) => <li key={item}><span>{String(index + 1).padStart(2, "0")}</span>{item}</li>)}
              </ol>
              <p className="bundle-disclosure">{c.bundleDisclosure}</p>
            </div>
          </div>
        </section>

        <section className="section price-test" id="price" ref={priceSection} aria-labelledby="price-title">
          <div className="container price-layout">
            <div className="section-head">
              <p className="eyebrow">EARLY-BIRD PRICE TEST</p>
              <h2 id="price-title">이 구성이라면 어느 가격에서 구매를 고려하시겠어요?</h2>
              <p className="section-lead">현재는 결제 단계가 아닌 수요조사입니다.<br />노출된 가격과 예상 구성을 확인한 뒤 실제 구매 의향을 알려주세요.</p>
            </div>
            <div className="price-card">
              <p>예상 얼리버드 가격</p>
              <strong>{variant ? `${displayedPrice.toLocaleString("ko-KR")}원` : "가격 확인 중…"}</strong>
              <small>최종 가격 아님 · 결제 없음</small>
              <button className="button" type="button" onClick={scrollToForm} disabled={!variant}>
                {c.ctaLabels.price}
              </button>
            </div>
          </div>
          <div className="container quick-intent" aria-label="가격에 대한 빠른 선택">
            <p>지금 생각에 가까운 항목을 선택해 주세요.</p>
            <div>
              {c.priceIntentPreview.map((item) => (
                <button type="button" key={item} onClick={() => choosePriceIntent(item)} disabled={!variant}>{item}</button>
              ))}
            </div>
          </div>
        </section>

        <section className="section form-zone" id="validation-form" aria-labelledby="form-title">
          <div className="container form-layout">
            <div className="section-head">
              <p className="eyebrow">1-MINUTE VALIDATION</p>
              <h2 id="form-title">1분만 투자해<br />첫 옷의 방향을 정해주세요</h2>
              <p className="section-lead">구매 상황, 가격과 구성에 대한 솔직한 답변을 받습니다. 지금 결제하거나 회원가입할 필요는 없습니다.</p>
              <div className="form-trust">
                <span>3단계</span><span>결제 없음</span><span>알림 선택</span>
              </div>
            </div>
            {variant ? <ValidationForm variant={variant} displayedPrice={displayedPrice} /> : <div className="form-loading" role="status">수요조사를 준비하고 있습니다…</div>}
          </div>
        </section>

        <section className="section faq" id="faq" aria-labelledby="faq-title">
          <div className="container faq-layout">
            <div className="section-head">
              <p className="eyebrow">FAQ</p>
              <h2 id="faq-title">자주 묻는 질문</h2>
            </div>
            <div className="faq-list">
              {c.faqItems.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p className="footer-disclaimer">{c.disclaimer}</p>
          <div className="footer-grid">
            <div>
              <a className="brand" href="#top">{c.brandName}<small>{c.brandNameEnglish}</small></a>
              <p>아기의 첫 옷, 피부에 닿는 기준부터.</p>
            </div>
            <div className="footer-meta">
              <strong>{c.company.name}</strong>
              <p>
                대표자: {c.company.representative}<br />
                사업자등록번호: {c.company.businessRegistrationNumber}<br />
                사업장: {c.company.address}<br />
                문의: <a href={`mailto:${c.company.email}`}>{c.company.email}</a>
              </p>
            </div>
          </div>
          <div className="footer-links">
            <Link href="/privacy">개인정보 처리 안내</Link>
            <a href={`mailto:${c.company.email}`}>문의하기</a>
            <a href="#validation-form">수요조사 참여</a>
          </div>
          <p className="copyright">© 2026 GenDerma. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
