import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ArmorGate CI",
  description: "Secure by Default prototype that catches and fixes security issues before they ship."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
