import type { Metadata, Viewport } from "next";
import { siteDescription, siteTitle } from "@/data/site";
import "./globals.css";

// 브라우저 탭에 보이는 제목과 설명
export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
};

// 휴대폰 화면 맞춤과 주소창 색 (배경 아이보리)
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F7F5EC",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full bg-ivory text-[17px] text-ink">{children}</body>
    </html>
  );
}
