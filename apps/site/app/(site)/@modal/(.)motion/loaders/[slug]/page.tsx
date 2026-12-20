import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("loaders");

export default function Page({ params }: PageProps<"/motion/loaders/[slug]">) {
  return <DemoModalRoute topic="loaders" params={params} />;
}
