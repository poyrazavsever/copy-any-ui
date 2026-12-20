import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("hover");

export default function Page({ params }: PageProps<"/motion/hover/[slug]">) {
  return <DemoModalRoute topic="hover" params={params} />;
}
