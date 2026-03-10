import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI SDLC Autopilot",
  description: "Full software development lifecycle — powered by AI. Zero humans required.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
