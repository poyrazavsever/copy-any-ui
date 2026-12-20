import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { embedScript, themeScript } from "@/lib/head-scripts";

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

const title = "drapeui: drape any design over your shadcn/ui app";
const description =
  "Apply a DESIGN.md to your shadcn/ui + Tailwind v4 app in one command: colours for light and dark mode with contrast you can count on, radius, motion and fonts.";

export const metadata: Metadata = {
  metadataBase: new URL("https://drapeui.com"),
  title: { default: title, template: "%s · drapeui" },
  description,
  applicationName: "drapeui",
  keywords: ["DESIGN.md", "shadcn/ui", "Tailwind CSS", "theme", "design tokens", "design system"],
  icons: { icon: "/brand/icon.svg", apple: "/brand/icon-512.png" },
  openGraph: {
    type: "website",
    url: "https://drapeui.com",
    siteName: "drapeui",
    title,
    description,
    images: [
      {
        url: "/before-after.png",
        width: 1440,
        height: 900,
        alt: "A shadcn/ui app before and after drapeui",
      },
    ],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/before-after.png"] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1226" },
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
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
