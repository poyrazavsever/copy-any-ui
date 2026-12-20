import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("scroll");

export default function Page({ params }: PageProps<"/motion/scroll/[slug]">) {
  return <DemoModalRoute topic="scroll" params={params} />;
}
