export const siteContent = {
  brandName: "젠더마",
  brandNameEnglish: "GenDerma",
  campaignName: "validation_01",
  landingBaseUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://gendermahome-preview.vercel.app",
  priceVariantA: 89_000,
  priceVariantB: 119_000,
  privacyRetentionPeriod: "수요검증 종료 후 1년",
  validationTargets: {
    landingViews: 300,
    viewsPerVariant: 100,
    leadConversionRate: 8,
    qualifiedLeads: 30,
    priceAcceptanceRate: 40,
    interviewOptIns: 10,
    repeatedReasonCount: 5,
  },
  heroCopy: {
    eyebrow: "출시 전 수요조사 · GenDerma First Wear Project",
    title: "아기의 피부에 처음 닿는 옷,\n소재부터 신중하게",
    description:
      "피부과 전문의가 소재와 착용 환경을 고려해 기획하는\n민감한 아기 피부를 위한 프리미엄 신생아 첫 옷 선물세트입니다.\n현재 정식 제작 전, 실제 구매자의 의견을 받고 있습니다.",
    trust: "약 1분 소요 · 결제 없음 · 출시 알림 선택 가능",
    imageDisclosure: "개발 중인 콘셉트 이미지로 최종 제품과 다를 수 있습니다.",
  },
  ctaLabels: {
    primary: "얼리버드 가격으로 의견 남기기",
    secondary: "구성과 개발 원칙 먼저 보기",
    price: "이 가격 기준으로 의견 남기기",
    submit: "의견 제출하기",
    share: "출산 선물을 고민하는 지인에게 공유하기",
  },
  problems: [
    {
      title: "이미 있는 선물일까 봐",
      description: "비슷한 제품이 겹치지 않을지, 받는 분이 정말 필요로 할지 고민됩니다.",
    },
    {
      title: "예쁘지만 몇 번 못 입을까 봐",
      description: "신생아 옷은 사용 기간이 짧기 때문에 디자인만큼 구성과 실용성이 중요합니다.",
    },
    {
      title: "아기 피부에 닿는 소재가 걱정돼서",
      description: "매일 피부에 닿는 옷일수록 촉감, 마찰, 봉제와 세탁 편의성을 확인하고 싶습니다.",
    },
  ],
  proposal:
    "젠더마는 특정 질환의 치료를 약속하는 옷이 아니라,\n아기의 피부에 반복적으로 닿는 소재와 착용 환경을 세심하게 고려한 일상용 첫 옷을 만들고자 합니다.\n\n피부과 전문의의 관점, 부모의 사용 편의성,\n선물하는 사람의 마음을 하나의 제품 경험으로 연결합니다.",
  audiences: [
    "6개월 안에 출산·백일 선물을 살 예정인 분",
    "최근 2년 안에 신생아 선물을 구매한 분",
    "예쁘면서도 실제로 자주 입힐 선물을 찾는 분",
    "민감한 아기 피부에 닿는 옷의 소재와 설계를 중요하게 생각하는 부모",
  ],
  principles: [
    {
      title: "피부 접촉 환경을 고려합니다",
      description: "촉감, 마찰, 봉제 위치와 같은 일상적인 접촉 요소를 제품 설계에 반영합니다.",
    },
    {
      title: "사용 편의성을 함께 봅니다",
      description: "입히고 벗기는 과정, 세탁과 관리, 실제 사용 기간을 고려합니다.",
    },
    {
      title: "확인된 내용만 말합니다",
      description: "소재와 시험 정보는 공급사 자료 및 검토 결과가 확인된 범위 안에서 공개합니다.",
    },
    {
      title: "선물 경험까지 설계합니다",
      description: "받는 순간의 인상뿐 아니라, 실제로 사용한 뒤 만족할 수 있는 구성을 지향합니다.",
    },
  ],
  bundleCandidates: [
    "신생아 바디수트 또는 우주복 1종",
    "함께 사용할 수 있는 소형 패브릭 아이템 1종",
    "선물 메시지 카드",
    "프리미엄 패키지",
    "소재 및 관리 안내 카드",
  ],
  bundleDisclosure:
    "구성, 색상, 사이즈, 소재 혼용률과 패키지는 현재 개발 중이며 수요조사와 샘플 테스트 결과에 따라 변경될 수 있습니다.",
  priceIntentPreview: [
    "이 가격이면 구매를 적극 고려한다",
    "실제 구성과 소재를 확인한 뒤 결정한다",
    "선물 패키지가 포함되면 고려한다",
    "가격이 부담스럽다",
    "현재는 구매 의향이 없다",
  ],
  formOptions: {
    relationToBaby: ["부모", "조부모", "친척", "친구", "직장 동료", "기타"],
    purchasePurpose: ["출산 선물", "백일 선물", "돌 선물", "직접 사용", "아직 미정"],
    purchaseTiming: ["1개월 이내", "3개월 이내", "6개월 이내", "6개월 이후", "미정"],
    priceIntent: ["적극 고려", "구성 확인 후 고려", "가격 부담", "구매 의향 없음"],
    mostAttractivePoint: [
      "피부과 전문의 기획",
      "피부 접촉 소재와 설계",
      "실제로 자주 쓰는 구성",
      "선물 패키지",
      "디자인",
      "기타",
    ],
    biggestConcern: [
      "가격",
      "소재 정보 부족",
      "사이즈",
      "세탁과 관리",
      "브랜드 인지도",
      "실제 제품 사진 부족",
      "출시 일정",
      "기타",
    ],
    contactMethod: ["이메일", "휴대전화"],
  },
  faqItems: [
    {
      q: "어떤 제품인가요?",
      a: "신생아의 피부에 처음 닿는 소재와 착용 환경을 고려해 개발 중인 프리미엄 첫 옷 선물세트입니다. 현재는 정식 생산 전 수요와 구성을 검증하는 단계입니다.",
    },
    {
      q: "피부 질환을 치료하는 제품인가요?",
      a: "아닙니다. 본 페이지는 특정 질환의 진단, 치료 또는 예방 효과를 안내하지 않습니다. 민감한 피부에 닿는 소재, 마찰, 착용과 관리 환경을 고려한 일상용 의류를 목표로 합니다.",
    },
    {
      q: "소재는 무엇인가요?",
      a: "최종 혼용률과 원단 사양은 샘플 개발과 검토 후 확정할 예정입니다. 확인되지 않은 효능을 먼저 주장하지 않고, 확정된 소재와 시험 정보만 공개하겠습니다.",
    },
    {
      q: "가격은 확정인가요?",
      a: "아닙니다. 현재 보이는 가격은 실제 구매 의향을 확인하기 위한 테스트 가격입니다. 최종 구성, 생산 조건과 품질 검토에 따라 변경될 수 있습니다.",
    },
    {
      q: "지금 결제해야 하나요?",
      a: "현재 단계에서는 결제를 받지 않습니다. 가격과 구성에 대한 의견, 인터뷰 참여 의향, 출시 알림 신청만 받고 있습니다.",
    },
    {
      q: "언제 출시되나요?",
      a: "출시 일정은 수요 검증, 샘플 제작과 사용성 확인 후 확정합니다. 알림을 신청하면 개발 진행과 출시 소식을 먼저 안내드립니다.",
    },
  ],
  disclaimer:
    "본 페이지는 개발 중인 제품의 수요를 확인하기 위한 사전 안내 페이지입니다. 이미지, 구성, 소재, 가격 및 출시 일정은 개발 과정에서 변경될 수 있습니다. 본 제품은 질환의 진단·치료·예방을 목적으로 안내되는 제품이 아닙니다.",
  company: {
    name: "젠더마(GenDerma)",
    representative: "박세영",
    businessRegistrationNumber: "614-81-08057",
    address: "청주시 상당구 중고개로 137 5층",
    email: "genderma@naver.com",
  },
} as const;

export type PriceVariant = "a" | "b";

export function getDisplayedPrice(variant: PriceVariant) {
  return variant === "a" ? siteContent.priceVariantA : siteContent.priceVariantB;
}
