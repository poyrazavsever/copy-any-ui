import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("slider");

export default function Page({ params }: PageProps<"/motion/slider/[slug]">) {
  return <DemoModalRoute topic="slider" params={params} />;
}
