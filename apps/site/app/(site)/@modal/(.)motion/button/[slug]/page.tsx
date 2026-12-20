import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("button");

export default function Page({ params }: PageProps<"/motion/button/[slug]">) {
  return <DemoModalRoute topic="button" params={params} />;
}
