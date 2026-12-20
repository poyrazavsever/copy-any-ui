import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("styles");

export default function Page({ params }: PageProps<"/motion/styles/[slug]">) {
  return <DemoModalRoute topic="styles" params={params} />;
}
