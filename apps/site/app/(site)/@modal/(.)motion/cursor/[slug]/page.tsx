import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("cursor");

export default function Page({ params }: PageProps<"/motion/cursor/[slug]">) {
  return <DemoModalRoute topic="cursor" params={params} />;
}
