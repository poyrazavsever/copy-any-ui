import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("infographic");

export default function Page({ params }: PageProps<"/motion/infographic/[slug]">) {
  return <DemoModalRoute topic="infographic" params={params} />;
}
