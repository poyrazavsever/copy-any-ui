import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("loading");

export default function Page({ params }: PageProps<"/motion/loading/[slug]">) {
  return <DemoModalRoute topic="loading" params={params} />;
}
