import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("text");

export default function Page({ params }: PageProps<"/motion/text/[slug]">) {
  return <DemoModalRoute topic="text" params={params} />;
}
