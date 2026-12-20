import { Agents } from "@/components/landing/agents";
import { Cta } from "@/components/landing/cta";
import { Hero } from "@/components/landing/hero";
import { MotionSection } from "@/components/landing/motion-section";
import { Pipeline } from "@/components/landing/pipeline";
import { Showcase } from "@/components/landing/showcase";

export default function Home() {
  return (
    <>
      <Hero />
      <Showcase />
      <Pipeline />
      <MotionSection />
      <Agents />
      <Cta />
    </>
  );
}
