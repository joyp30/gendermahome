import type { Metadata } from "next";
import { siteContent } from "@/content/site-content";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteContent.landingBaseUrl),
  title: "젠더마 | 민감한 아기 피부를 위한 첫 옷 선물세트 수요조사",
  description:
    "피부과 전문의가 소재와 착용 환경을 고려해 기획하는 신생아 첫 옷 선물세트. 정식 제작 전 예상 가격과 구성에 대한 의견을 받고 있습니다.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "아기의 피부에 처음 닿는 옷, 소재부터 신중하게",
    description: "출산·백일 선물을 구매할 분의 의견을 기다립니다. 약 1분, 결제 없이 참여할 수 있습니다.",
    locale: "ko_KR",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "젠더마 첫 옷 선물세트 출시 전 수요조사" }],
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
