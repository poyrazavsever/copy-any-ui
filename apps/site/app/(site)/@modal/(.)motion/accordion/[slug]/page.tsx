import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("accordion");

export default function Page({ params }: PageProps<"/motion/accordion/[slug]">) {
  return <DemoModalRoute topic="accordion" params={params} />;
}
