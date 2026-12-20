import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("dropdown");

export default function Page({ params }: PageProps<"/motion/dropdown/[slug]">) {
  return <DemoModalRoute topic="dropdown" params={params} />;
}
