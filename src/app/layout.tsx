import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

/** Headings and numbers: geometric, matches the logo. */
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

/** Body and form text: built for small sizes on screens. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.APP_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Serviced Accommodation in London & Northampton | Elevate Living Estates",
    template: "%s | Elevate Living Estates",
  },
  description:
    "Fully serviced homes in London and Northampton for business, relocation and family stays, from a few nights to a few months. Plus short-let management for landlords from 12%.",
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "Elevate Living Estates",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a2e45",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      className={`${outfit.variable} ${inter.variable} h-full scroll-smooth antialiased`}
    >
      <body className="flex min-h-full flex-col bg-linen font-sans text-ink">
        {children}
      </body>
    </html>
  );
}
