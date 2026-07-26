# 젠더마 SNS 수요검증 랜딩페이지

젠더마(GenDerma)의 프리미엄 신생아 첫 옷 선물세트에 대한 출시 전 수요를 확인하는 한국어 모바일 우선 랜딩페이지입니다. 결제와 회원가입은 없으며, SNS 유입 → 가격 확인 → 3단계 의견 제출 → 선택적 인터뷰·출시 알림 흐름을 측정합니다.

## 콘텐츠와 실험 설정 수정

운영자가 자주 바꿀 내용은 `content/site-content.ts`에 모았습니다.

- 브랜드명, 캠페인명, 대표 랜딩 URL
- 89,000원·119,000원 A/B 가격
- Hero, CTA, 문제, 제안, 대상, 개발 원칙, 구성 후보
- 폼 선택지, FAQ, 개발 중 고지
- 개인정보 보유 기간과 회사 기본정보
- 1차 파일럿 성공 기준

확정되지 않은 제품 구성, 색상, 사이즈, 소재 혼용률과 출시 일정은 사실처럼 채우지 말고 `개발 중` 상태를 유지하세요. 대표자명과 사업장 주소가 변경되면 실제 사업자 정보와 일치하도록 갱신해야 합니다.

페이지 이미지는 다음 경로에서 관리합니다.

- `public/images/development-sample.png`: Hero 제품 개발 콘셉트
- `public/images/product-planning-concept.jpg`: 두 명의 제품기획 참여자가 샘플을 검토하는 콘셉트
- `public/og.png`: SNS 공유 카드

## 설치와 로컬 실행

Node.js 22.13 이상이 필요합니다.

```bash
npm install
cp .env.example .env.local
npm run dev
```

`SUBMISSION_HASH_SALT`는 충분히 긴 임의 문자열로 교체합니다. 관리자 이메일, API 키, 우회 토큰과 실제 신청 데이터는 코드나 Git에 넣지 않습니다.

## 환경변수

- `NEXT_PUBLIC_ANALYTICS_ENDPOINT`: 선택적 분석 수집 주소. 없으면 `window.dataLayer`와 브라우저 이벤트만 사용
- `NEXT_PUBLIC_SITE_URL`: canonical·공유 메타데이터에 사용할 대표 URL
- `SUBMISSION_HASH_SALT`: 원문 IP를 저장하지 않고 제출 제한용 지문을 만들 때 쓰는 서버 비밀값
- `SITES_BACKEND_URL`: Vercel에서 Sites 제출 API를 호출할 때의 서버 URL
- `SITES_BYPASS_TOKEN`: Vercel 서버에서만 사용하는 Sites 우회 토큰

## 가격 A/B 테스트

첫 방문 때 A(89,000원) 또는 B(119,000원)를 50:50으로 배정하고 `localStorage`의 `genderma_price_variant_v1`에 저장합니다. 같은 브라우저에서는 재방문과 내부 이동 후에도 가격이 유지됩니다.

QA와 광고 테스트에서는 아래처럼 강제할 수 있습니다.

```text
/?variant=a
/?variant=b
```

강제 지정한 값도 이후 방문에 유지됩니다. Variant에 따라 가격만 달라지고 카피, 이미지, 구성과 버튼 문구는 동일합니다.

## UTM과 분석 이벤트

첫 방문의 `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `referrer`를 익명 식별자와 함께 저장해 제출 데이터에 포함합니다. 이메일, 전화번호와 자유 의견 원문은 분석 이벤트로 보내지 않습니다.

구현 이벤트:

- `landing_view`
- `hero_cta_click`
- `secondary_cta_click`
- `scroll_50`
- `scroll_90`
- `price_section_view`
- `price_intent_select`
- `lead_form_start`
- `lead_form_step_complete`
- `lead_form_submit`
- `lead_form_error`
- `interview_opt_in`
- `thank_you_view`
- `share_click`

## 데이터 저장과 확인

제출 결과는 Cloudflare D1의 `validation_leads` 표에 서버 측으로 저장됩니다. 연락처는 브라우저 분석 도구가 아닌 D1에만 저장합니다. 허니팟, 최소 작성 시간, 시간당 제출 제한, 캠페인·익명 ID 기준 중복 방지를 적용했습니다.

Sites 환경의 DB 바인딩 이름은 `.openai/hosting.json`의 `DB`입니다. 연결된 배포 환경에서 다음 SQL로 요약을 확인할 수 있습니다.

```sql
SELECT price_variant,
       COUNT(*) AS submissions,
       SUM(qualified_lead) AS qualified_leads,
       SUM(interview_opt_in) AS interview_opt_ins
FROM validation_leads
GROUP BY price_variant;
```

최근 신청 내역을 확인할 때 연락처가 출력될 수 있으므로 접근 권한이 있는 운영자만 실행합니다.

```sql
SELECT created_at, utm_source, utm_content, price_variant, displayed_price,
       relation_to_baby, purchase_purpose, purchase_timing, price_intent,
       most_attractive_point, biggest_concern, interview_opt_in,
       marketing_opt_in, qualified_lead
FROM validation_leads
ORDER BY created_at DESC
LIMIT 100;
```

운영용 CSV는 아래 열을 기준으로 광고 플랫폼 데이터와 합칩니다.

```csv
date,channel,utm_content,price_variant,ad_spend,impressions,clicks,landing_views,form_starts,form_submits,qualified_leads,interview_opt_ins,top_attractive_point,top_concern,notes
```

개인정보가 필요한 내보내기는 최소 인원만 접근하고, 목적이 끝나면 즉시 삭제합니다.

## 검사와 빌드

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

`npm test`는 프로덕션 빌드 후 Hero·섹션·A/B 가격·폼·UTM·분석 이벤트·서버 검증·금지 문구·비밀값 노출을 확인합니다.

## 배포

Sites 배포는 `.openai/hosting.json`의 기존 `project_id`와 D1 `DB` 바인딩을 그대로 사용합니다. Vercel은 `vercel.json`의 표준 Next.js 빌드를 사용하며, 폼 데이터를 Sites D1에 저장하려면 Vercel에 `SITES_BACKEND_URL`과 `SITES_BYPASS_TOKEN`을 서버 환경변수로 설정합니다.

## 수동 QA 체크리스트

- [ ] 360px, 390px 모바일과 데스크톱에서 가로 스크롤·겹침 없음
- [ ] 첫 화면에서 제품, 대상, 행동 버튼이 5초 안에 이해됨
- [ ] `?variant=a`는 89,000원, `?variant=b`는 119,000원이며 새로고침 후 유지됨
- [ ] Threads·Instagram 테스트 URL의 첫 UTM이 제출 데이터에 저장됨
- [ ] 각 단계 필수값 누락, 이메일·휴대전화 형식 오류가 필드 가까이에 표시됨
- [ ] 이전 버튼으로 돌아와도 기존 입력값이 유지됨
- [ ] 개인정보 필수 동의와 인터뷰·출시 알림 선택 동의가 분리됨
- [ ] 중복 클릭이 두 번 저장되지 않고, 서버 오류 후 입력값이 유지됨
- [ ] 성공 후 `/thank-you`로 이동하고 인터뷰 동의자 안내가 보임
- [ ] 공유 링크에 referral UTM이 포함됨
- [ ] Tab·Shift+Tab·Enter·Space만으로 링크, 버튼, 폼, FAQ를 사용 가능
- [ ] 포커스 표시, 폼 label, 오류 `alert`, 완료 `status`, 이미지 대체 텍스트 확인
- [ ] 내부 앵커, 개인정보 페이지, 문의 이메일 링크 오류 없음
- [ ] 의료 효과 오인 문구, 실제 개인정보, `.env`, API 키와 비밀 토큰이 저장소에 없음
- [ ] 14개 분석 이벤트가 의도한 시점에 발생하고 연락처·자유 의견은 포함되지 않음
- [ ] 모든 콘셉트 이미지에 개발 중 고지가 보임
