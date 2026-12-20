import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("background");

export default function Page({ params }: PageProps<"/motion/background/[slug]">) {
  return <DemoModalRoute topic="background" params={params} />;
}
