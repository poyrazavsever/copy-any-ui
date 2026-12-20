import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("entrance");

export default function Page({ params }: PageProps<"/motion/entrance/[slug]">) {
  return <DemoModalRoute topic="entrance" params={params} />;
}
