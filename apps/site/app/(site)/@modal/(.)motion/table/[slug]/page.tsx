import { DemoModalRoute, modalParams } from "@/components/demo-modal-route";

export const generateStaticParams = modalParams("table");

export default function Page({ params }: PageProps<"/motion/table/[slug]">) {
  return <DemoModalRoute topic="table" params={params} />;
}
