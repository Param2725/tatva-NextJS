import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Company Registration, MSME, Trademark & ISO Consultants in Ahmedabad | Tatva Consultancy",
    template: "%s | Tatva Consultancy",
  },
  description:
    "Company registration, MSME, trademark, GeM, ISO and industrial approvals handled by Tatva Consultancy, Ahmedabad. Helping Indian businesses since 2016.",
  openGraph: { type: "website", siteName: site.name, locale: "en_IN" },
};

export const viewport: Viewport = { themeColor: "#03045e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={inter.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
