import type { Metadata, Viewport } from "next";
import "./globals.css";
import RegisterSW from "./RegisterSW";

export const metadata: Metadata = {
  title: "띵킹 - 오늘의 생각",
  description: "한 주제에 먼저 투표하고, 생각을 나누고, AI의 생각과 비교해 보세요.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#111827",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full">
        <RegisterSW />
        <div className="mx-auto min-h-screen max-w-md bg-white shadow-sm">{children}</div>
      </body>
    </html>
  );
}
