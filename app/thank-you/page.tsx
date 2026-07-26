import { ThankYouClient } from "@/components/ThankYouClient";

export const metadata = {
  title: "의견 접수 완료 | 젠더마",
  description: "젠더마 첫 옷 선물세트 수요조사에 참여해 주셔서 감사합니다.",
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return <ThankYouClient />;
}
