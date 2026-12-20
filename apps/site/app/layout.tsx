import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { themeScript } from "@/components/theme-toggle";
import "./globals.css";
import "./designs.generated.css";

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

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
      className={`${sans.variable} ${mono.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed theme script, no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-svh flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
