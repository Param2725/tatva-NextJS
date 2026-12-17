import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

// Only the main character set loads early. The rest, such as ₹, loads where it is used.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Company Registration, MSME, Trademark & ISO Consultants in Ahmedabad | Tatva Consultancy",
    template: "%s | Tatva Consultancy",
  },
};

export const viewport: Viewport = { themeColor: "#03045e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={inter.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
