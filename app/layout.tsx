import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Star Shopu",
  description: "Collect stars, shop cute loot, track your stash",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${nunito.variable} font-display`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
