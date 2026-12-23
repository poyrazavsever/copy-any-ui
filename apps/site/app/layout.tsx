import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { WebMcp } from "@/components/web-mcp";
import { AGENT_META } from "@/lib/agent/markdown";
import { embedScript, themeScript } from "@/lib/head-scripts";
import { pageMetadata, SITE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/lib/seo";

import "./globals.css";
import "./designs.generated.css";

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });
const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const home = pageMetadata({
  title: "drapeui",
  description: SITE_DESCRIPTION,
  path: "/",
  image: "home",
  imageAlt: "drapeui: drape any design over your app",
});

/** What a page gets when it sets nothing itself. Canonical links are per page, so none is set here. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "technology",
  other: AGENT_META,
  formatDetection: { telephone: false, email: false, address: false },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/brand/icon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: { url: "/brand/apple-touch-icon.png", sizes: "180x180" },
  },
  openGraph: { ...home.openGraph, title: SITE_TITLE },
  twitter: { ...home.twitter, title: SITE_TITLE },
  // Set these in the hosting settings to prove the site is ours in Search Console and Bing.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#02050c" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${mono.variable} ${serif.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed theme script, no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeScript + embedScript }} />
      </head>
      <body className="min-h-svh">
        {children}
        <WebMcp />
      </body>
    </html>
  );
}
