import type { Metadata, Viewport } from "next";
import { Jua } from "next/font/google";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import RegisterSW from "./RegisterSW";
import Splash from "./Splash";

// 제목·버튼에 쓰는 둥글고 귀여운 글씨
const jua = Jua({ weight: "400", subsets: ["latin"], variable: "--font-jua", display: "swap" });

export const metadata: Metadata = {
  title: "Thinking - AI와 우리들의 생각",
  description: "한 주제에 먼저 투표하고, 생각을 나누고, AI의 생각과 비교해 보세요.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${jua.variable} h-full antialiased`}>
      <body className="min-h-full">
        <RegisterSW />
        <Splash />
        <div className="mx-auto min-h-screen max-w-md">{children}</div>
      </body>
    </html>
  );
}
