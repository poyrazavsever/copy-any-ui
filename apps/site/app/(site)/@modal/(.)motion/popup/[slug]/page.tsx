import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("popup");

export default function Page({ params }: PageProps<"/motion/popup/[slug]">) {
  return <DemoModalRoute topic="popup" params={params} />;
}
