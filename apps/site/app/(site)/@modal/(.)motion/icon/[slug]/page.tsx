import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("icon");

export default function Page({ params }: PageProps<"/motion/icon/[slug]">) {
  return <DemoModalRoute topic="icon" params={params} />;
}
