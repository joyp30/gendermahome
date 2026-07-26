import Link from "next/link";
import { siteContent } from "@/content/site-content";

export const metadata = {
  title: "개인정보 처리 안내 | 젠더마",
  description: "젠더마 첫 옷 선물세트 수요조사 개인정보 수집 및 이용 안내",
};

export default function PrivacyPage() {
  return (
    <main className="privacy">
      <div className="container">
        <article>
          <p className="eyebrow">PRIVACY</p>
          <h1>개인정보 처리 안내</h1>
          <p>젠더마는 출시 전 수요조사 접수, 선택적 인터뷰와 출시 알림을 위해 필요한 정보만 수집합니다.</p>

          <h2>1. 수집 항목과 이용 목적</h2>
          <table>
            <thead><tr><th>구분</th><th>수집 항목</th><th>이용 목적</th></tr></thead>
            <tbody>
              <tr><td>수요조사</td><td>설문 응답, 노출 가격, 익명·세션 식별자, 유입경로</td><td>구매 상황, 메시지와 가격 수요 분석</td></tr>
              <tr><td>연락처</td><td>선택한 이메일 또는 휴대전화 번호</td><td>응답 확인 및 선택한 연락 제공</td></tr>
              <tr><td>인터뷰</td><td>인터뷰 참여 의사</td><td>10분 인터뷰 일정 조율</td></tr>
              <tr><td>출시 알림</td><td>알림 수신 동의</td><td>개발 진행과 얼리버드 소식 안내</td></tr>
            </tbody>
          </table>
          <p>스팸과 반복 제출을 제한하기 위해 접속 정보를 일방향으로 변환한 값과 제출 시각이 일시적으로 처리될 수 있습니다. 원문 IP 주소는 신청 정보에 저장하지 않습니다.</p>

          <h2>2. 보유 및 이용 기간</h2>
          <p>수요조사 응답과 연락처는 {siteContent.privacyRetentionPeriod}까지 보관한 뒤 파기합니다. 인터뷰 연락처는 인터뷰 종료 후 3개월 이내, 출시 알림 연락처는 수신 거부 또는 출시 후 1년 중 먼저 도래하는 시점에 파기합니다. 법령상 보존 의무가 있는 경우에는 해당 기간을 따릅니다.</p>

          <h2>3. 동의 거부 권리</h2>
          <p>개인정보 수집 및 이용 동의를 거부할 수 있습니다. 다만 필수 동의를 하지 않으면 연락처가 포함된 수요조사를 제출할 수 없습니다. 인터뷰와 출시 알림 동의는 선택이며, 동의하지 않아도 수요조사 제출에는 영향이 없습니다.</p>

          <h2>4. 처리 위탁 및 제3자 제공</h2>
          <p>홈페이지 운영을 위해 배포 및 데이터 저장 서비스를 이용할 수 있습니다. 젠더마는 별도 동의나 법적 근거 없이 개인정보를 판매하거나 제3자에게 제공하지 않습니다. 실제 운영 서비스가 확정되면 수탁자와 위탁 업무를 이 페이지에 공개합니다.</p>

          <h2>5. 이용자의 권리와 문의</h2>
          <p>개인정보 열람, 정정, 삭제, 처리 정지 또는 수신 거부를 요청할 수 있습니다. 문의: <a href={`mailto:${siteContent.company.email}`}>{siteContent.company.email}</a></p>

          <h2>6. 안내의 변경</h2>
          <p>본 안내는 2026년 7월 26일부터 적용됩니다. 내용이 변경되면 시행 전에 홈페이지를 통해 알립니다.</p>
          <Link className="button secondary" href="/">홈으로 돌아가기</Link>
        </article>
      </div>
    </main>
  );
}
