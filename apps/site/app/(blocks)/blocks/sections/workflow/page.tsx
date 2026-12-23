import { Geist } from "next/font/google";
import { Flow } from "./flow";
import s from "./workflow.module.css";

export const metadata = { title: "Workflow · Section blocks · drapeui" };

const sans = Geist({ subsets: ["latin"], variable: "--font-workflow" });

export default function WorkflowSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="workflow-title">
      <Flow />
    </section>
  );
}
