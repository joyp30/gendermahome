# 젠더마 출시 전 수요검증 홈페이지

프리미엄 베이비 텍스타일 브랜드 젠더마의 한국어 모바일 우선 홈페이지입니다. 결제와 회원가입은 없으며, 출시 알림 신청·5문항 설문·선택적 인터뷰 신청을 받습니다.

## 콘텐츠 수정

비개발자는 `content/site-content.ts`에서 브랜드 문구, 전문의 참여 범위, 7가지 검토 항목, 제품별 검토기록, 샘플 변경사항, 개발 원칙, 개발 기록, FAQ와 회사 정보를 수정할 수 있습니다. 화면 동작과 제출 로직은 `components/LandingPage.tsx`에 분리되어 있습니다. 개발 중 샘플 이미지는 `public/images/development-sample.png`, 전문의 검토 연출 이미지는 `public/images/dermatologist-review.png`입니다.

전문의의 성명과 회사 내 공식 직책, 회사 대표자명과 사업장 주소는 실제 정보가 확정되면 `content/site-content.ts`에서 반드시 교체하세요. 제품별 검토기록은 실제 검토자료와 일치하도록 담당 전문의의 확인을 거쳐 갱신해야 합니다. 개인정보 안내의 위탁업체와 보유기간도 실제 운영 조건에 맞춰 법률 검토 후 확정해야 합니다.

## 설치와 실행

Node.js 22.13 이상이 필요합니다.

```bash
npm install
cp .env.example .env.local
npm run dev
```

로컬 주소는 실행 화면에 표시됩니다. `SUBMISSION_HASH_SALT`는 충분히 긴 임의 문자열로 바꾸세요. `NEXT_PUBLIC_ANALYTICS_ENDPOINT`는 별도 분석 수집 주소를 사용할 때만 설정합니다. 관리자 이메일, API 키, 비밀값은 코드에 넣지 않습니다.

## 데이터와 분석

출시 알림과 설문은 Cloudflare D1의 `DB` 바인딩에 저장됩니다. 표는 첫 제출 시 안전하게 생성되며, 이메일 중복 신청은 동일한 성공 메시지로 처리합니다. 숨은 입력값, 최소 입력 시간, 시간당 제출 제한으로 기본적인 스팸을 줄입니다.

다음 분석 이벤트는 `window.dataLayer`, `genderma:analytics` 브라우저 이벤트, 선택적 분석 수집 주소로 전달됩니다.

- `page_view`
- `launch_cta_click`
- `lead_submit`
- `survey_start`
- `survey_complete`
- `interview_opt_in`
- `development_post_view`

UTM 매개변수(`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`)와 `message` 값은 신청·설문과 함께 저장됩니다. 메시지별 링크 예: `/?utm_source=instagram&utm_campaign=prelaunch&message=touch_standard`.

## 테스트와 배포

```bash
npm test
npm run lint
npm run build
```

Sites로 배포할 때 `.openai/hosting.json`의 D1 바인딩을 유지하고 호스팅 환경에 `SUBMISSION_HASH_SALT`를 설정합니다. 운영 도메인이 정해지면 `app/layout.tsx`의 `metadataBase`와 `.env`의 사이트 주소를 실제 도메인으로 변경합니다.

Vercel 테스트 배포는 표준 Next.js 빌드를 사용합니다. Vercel 환경에 `SITES_BACKEND_URL`과 비밀값 `SITES_BYPASS_TOKEN`을 설정하면 폼 제출을 Sites의 D1 저장소로 안전하게 전달합니다. 우회 토큰은 브라우저 코드나 저장소에 넣지 않습니다.

## 수동 QA 체크리스트

- [ ] 360px, 390px 모바일과 데스크톱에서 가로 스크롤·겹침 없음
- [ ] 헤더, 히어로, 설문, 출시 알림, FAQ, 개인정보, 회사 정보 노출 확인
- [ ] 출시 알림: 빈 값, 잘못된 이메일, 동의 누락, 정상 제출, 중복 제출 확인
- [ ] 설문: 5문항 누락 검증, 자유 입력, 인터뷰 선택/해제, 이메일·동의 검증, 정상 제출 확인
- [ ] 키보드 Tab/Shift+Tab/Enter/Space만으로 모든 링크·버튼·폼·FAQ 사용 가능
- [ ] 포커스 표시, 폼 라벨, 오류 `alert`, 완료 `status`, 이미지 대체 텍스트 확인
- [ ] 내부 앵커, 개인정보 페이지, 이메일 링크 오류 확인
- [ ] 금지 표현 전체 검색과 효능 오인 가능 문구 검토
- [ ] `.env`, API 키, 개인정보, 실제 신청 데이터가 저장소에 포함되지 않았는지 확인
- [ ] 7개 분석 이벤트와 UTM/메시지 값 수집 확인
- [ ] 개발 중 샘플 이미지에 “개발 중 이미지” 표시 확인
- [ ] 전문의 성명·회사 내 직책·검토기록이 실제 확인 자료와 일치하는지 담당자 확인
- [ ] 전문의 참여 문구가 추천·인증·보증 또는 진료·처방으로 오해되지 않는지 확인
