import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Oakley Coach",
  description: "Voice-first AI learning coach for smart glasses users."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
