import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { Agents } from "@/components/landing/agents";
import { Blocks } from "@/components/landing/blocks";
import { Cta } from "@/components/landing/cta";
import { Hero } from "@/components/landing/hero";
import { MotionSection } from "@/components/landing/motion-section";
import { Picks } from "@/components/landing/picks";
import { Pipeline } from "@/components/landing/pipeline";
import { Showcase } from "@/components/landing/showcase";
import {
  organizationLd,
  pageMetadata,
  SITE_DESCRIPTION,
  SITE_TITLE,
  softwareLd,
  websiteLd,
} from "@/lib/seo";

const { alternates, openGraph, twitter } = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
  image: "home",
});

// The layout holds the title: a title set here would get the site name twice.
export const metadata: Metadata = {
  alternates,
  openGraph: { ...openGraph, title: SITE_TITLE },
  twitter: { ...twitter, title: SITE_TITLE },
};

export default function Home() {
  return (
    <>
      <JsonLd graph={[organizationLd, websiteLd, softwareLd]} />
      <Hero />
      <Picks />
      <Showcase />
      <Pipeline />
      <Blocks />
      <MotionSection />
      <Agents />
      <Cta />
    </>
  );
}
