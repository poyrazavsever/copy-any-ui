import { Geist } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Flow } from "./flow";
import s from "./workflow.module.css";

export const metadata = blockMetadata("sections", "workflow");

const sans = Geist({ subsets: ["latin"], variable: "--font-workflow" });

export default function WorkflowSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="workflow-title">
      <Flow />
    </section>
  );
}
