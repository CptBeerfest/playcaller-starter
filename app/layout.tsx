import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PlayCaller Starter — Live Sports Intelligence",
  description:
    "A minimal Next.js app demonstrating the PlayCaller sports data API: live NFL games, standings, and injury signals from a free Sandbox key.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
