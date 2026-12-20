import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("progress");

export default function Page({ params }: PageProps<"/motion/progress/[slug]">) {
  return <DemoModalRoute topic="progress" params={params} />;
}
