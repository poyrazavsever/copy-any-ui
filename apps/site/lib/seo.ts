import type { Metadata } from "next";
import { heroAbout, pageAbout, sectionAbout } from "./block-about";
import { type BlockKind, blockTitle } from "./block-title";
import { NPM, REPO } from "./designs";
import { heroes } from "./heroes";
import { landingPages } from "./landing-pages";
import { sections } from "./sections";

export const SITE = "https://drapeui.com";
export const SITE_NAME = "drapeui";
export const SITE_TITLE = "drapeui: drape any design over your app";
export const SITE_DESCRIPTION =
  "Open source themes, blocks and motion for shadcn/ui, Tailwind, daisyUI, MUI, Mantine, Bootstrap and more. Turn any DESIGN.md into a theme with one command.";

interface PageSeo {
  /** Without the site name: the root layout adds it. */
  title: string;
  description: string;
  /** Site-relative, starting with a slash. */
  path: string;
  /** A 1200x630 picture under public/og, without the extension. */
  image: string;
  imageAlt?: string;
  type?: "website" | "article";
  /** False keeps a page out of search results while its links still count. */
  index?: boolean;
}

/**
 * The metadata every page needs, from one short description of it. Next.js replaces `openGraph`
 * and `twitter` as a whole instead of merging them with the layout's, so each page sets them in full.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  imageAlt = title,
  type = "website",
  index = true,
}: PageSeo): Metadata {
  const url = `/og/${image}.jpg`;
  const social = `${title} · ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(index ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type,
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      title: social,
      description,
      images: [{ url, width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: social,
      description,
      images: [{ url, alt: imageAlt }],
    },
  };
}

export interface BlockEntry {
  kind: BlockKind;
  slug: string;
  title: string;
  about: string;
  path: string;
}

/** Every block with the title and description its page uses. Server only. */
export const blocks: BlockEntry[] = [
  ...landingPages.map((p) => ({
    kind: "pages" as const,
    slug: p.slug,
    title: blockTitle("pages", p),
    about: pageAbout[p.slug] ?? "",
    path: `/blocks/pages/${p.slug}`,
  })),
  ...heroes.map((h) => ({
    kind: "heroes" as const,
    slug: h.slug,
    title: blockTitle("heroes", h),
    about: heroAbout[h.slug] ?? "",
    path: `/blocks/heroes/${h.slug}`,
  })),
  ...sections.map((s) => ({
    kind: "sections" as const,
    slug: s.slug,
    title: blockTitle("sections", s),
    about: sectionAbout[s.slug] ?? "",
    path: `/blocks/sections/${s.slug}`,
  })),
];

/** The metadata of one block page. A block without a description fails the build. */
export function blockMetadata(kind: BlockKind, slug: string): Metadata {
  const block = blocks.find((b) => b.kind === kind && b.slug === slug);
  if (!block?.about) throw new Error(`Add ${kind}/${slug} to its list and to lib/block-about.ts`);
  return pageMetadata({
    title: block.title,
    description: block.about,
    path: block.path,
    image: `${kind}/${slug}`,
  });
}

type JsonLd = Record<string, unknown>;

const org = { "@id": `${SITE}/#organization` };

export const organizationLd: JsonLd = {
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: SITE_NAME,
  url: SITE,
  logo: `${SITE}/brand/icon-512.png`,
  sameAs: [REPO, NPM],
};

export const websiteLd: JsonLd = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  name: SITE_NAME,
  url: SITE,
  description: SITE_DESCRIPTION,
  inLanguage: "en",
  publisher: org,
};

export const softwareLd: JsonLd = {
  "@type": "SoftwareApplication",
  "@id": `${SITE}/#software`,
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: SITE,
  image: `${SITE}/og/home.jpg`,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "macOS, Windows, Linux",
  downloadUrl: NPM,
  license: `${REPO}/blob/main/LICENSE`,
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  publisher: org,
};

/** Where a page sits: `[name, path]` from the top, without the home page. */
export function breadcrumbLd(trail: [string, string][]): JsonLd {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [[SITE_NAME, ""] as [string, string], ...trail].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${SITE}${path}`,
    })),
  };
}

export function itemListLd(name: string, items: { title: string; path: string }[]): JsonLd {
  return {
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.title,
      url: `${SITE}${it.path}`,
    })),
  };
}
