import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("transition");

export default function Page({ params }: PageProps<"/motion/transition/[slug]">) {
  return <DemoModalRoute topic="transition" params={params} />;
}
