"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { siteContent } from "@/content/site-content";
import { track } from "@/lib/analytics";

export function ThankYouClient() {
  const [interviewOptIn, setInterviewOptIn] = useState(false);
  const [variant, setVariant] = useState("");
  const [shareStatus, setShareStatus] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const currentVariant = params.get("variant") || "";
    const qualified = params.get("qualified") === "1";
    const interview = params.get("interview") === "1" || window.sessionStorage.getItem("genderma_interview_opt_in") === "1";
    const timer = window.setTimeout(() => {
      setVariant(currentVariant);
      setInterviewOptIn(interview);
    }, 0);
    track("thank_you_view", { variant: currentVariant, qualified_lead: qualified });
    return () => window.clearTimeout(timer);
  }, []);

  async function share() {
    const url = new URL("/", window.location.origin);
    url.searchParams.set("utm_source", "referral");
    url.searchParams.set("utm_medium", "share");
    url.searchParams.set("utm_campaign", siteContent.campaignName);
    url.searchParams.set("utm_content", "thank_you_share");
    if (variant === "a" || variant === "b") url.searchParams.set("variant", variant);
    const shareData = {
      title: "젠더마 첫 옷 선물세트 수요조사",
      text: "출산·백일 선물을 준비하고 있다면 1분 수요조사에 의견을 남겨주세요.",
      url: url.toString(),
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        track("share_click", { channel: "native_share" });
        setShareStatus("공유 화면을 열었습니다.");
        return;
      } catch {
        setShareStatus("");
      }
    }

    await navigator.clipboard.writeText(url.toString());
    track("share_click", { channel: "clipboard" });
    setShareStatus("공유 링크를 복사했습니다.");
  }

  return (
    <main className="thank-you">
      <section className="thank-you-card" aria-labelledby="thank-you-title">
        <div className="thank-you-mark" aria-hidden="true">✓</div>
        <p className="eyebrow">RESPONSE RECEIVED</p>
        <h1 id="thank-you-title">의견이 접수되었습니다</h1>
        <p>
          남겨주신 선택은 제품 구성, 가격, 메시지를 결정하는 데 사용됩니다.<br />
          출시 알림에 동의하신 분께는 개발 진행과 얼리버드 소식을 먼저 안내드리겠습니다.
        </p>
        {interviewOptIn && (
          <p className="interview-thanks">
            <strong>10분 인터뷰 참여에 동의해 주셔서 감사합니다.</strong><br />
            선택하신 연락 방법으로 일정 조율 안내를 드리겠습니다.
          </p>
        )}
        <div className="thank-you-actions">
          <button className="button" type="button" onClick={share}>{siteContent.ctaLabels.share}</button>
          <Link className="button secondary" href="/">홈으로 돌아가기</Link>
        </div>
        <p className="share-status" role="status">{shareStatus}</p>
      </section>
    </main>
  );
}
