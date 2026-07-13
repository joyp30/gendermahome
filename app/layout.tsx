import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://genderma.kr"),
  title: "젠더마 | 아기의 첫 옷, 피부에 닿는 기준부터",
  description:
    "소재, 봉제, 확인 가능한 정보를 기준으로 아기의 첫 옷을 개발하는 프리미엄 베이비 텍스타일 브랜드 젠더마입니다.",
  openGraph: {
    title: "젠더마 | 아기의 첫 옷, 피부에 닿는 기준부터",
    description: "제품 개발 과정을 투명하게 공개하는 프리미엄 베이비 텍스타일 브랜드",
    locale: "ko_KR",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "젠더마 — 아기의 첫 옷, 피부에 닿는 기준부터." }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
