import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NovaCare AI — Intelligent Customer Support",
  description: "AI-powered customer support assistant",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
