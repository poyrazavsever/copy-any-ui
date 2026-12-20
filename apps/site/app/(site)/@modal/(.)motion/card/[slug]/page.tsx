import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("card");

export default function Page({ params }: PageProps<"/motion/card/[slug]">) {
  return <DemoModalRoute topic="card" params={params} />;
}
