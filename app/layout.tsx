import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ruoshui.fun — 短链接",
  description: "把长链接变短",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh">
      <body>{children}</body>
    </html>
  );
}
