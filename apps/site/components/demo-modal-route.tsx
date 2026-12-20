import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FRAMED_TOPICS } from "@/app/(site)/motion/modal-topics";
import { MODAL_PATTERNS } from "@/app/(site)/motion/registry";
import { DemoModal } from "./demo-modal";

/**
 * What each intercepted demo route renders: the same pattern as its page, over the page the
 * link was followed from. The slug is URL data, so it is read inside <Suspense>.
 */
export function DemoModalRoute({
  topic,
  params,
}: {
  topic: string;
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <Content topic={topic} params={params} />
    </Suspense>
  );
}

async function Content({ topic, params }: { topic: string; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pattern = MODAL_PATTERNS[topic]?.find((p) => p.slug === slug);
  if (!pattern) notFound();
  const href = `/motion/${topic}/${slug}`;
  if (FRAMED_TOPICS.has(topic))
    return (
      <DemoModal topic={topic} title={pattern.title} hint={pattern.hint} href={href} framed>
        <iframe src={href} title={pattern.title} className="block size-full border-0" />
      </DemoModal>
    );
  return (
    <DemoModal topic={topic} title={pattern.title} hint={pattern.hint} href={href}>
      <div data-lab={slug}>{pattern.render()}</div>
    </DemoModal>
  );
}

export const modalParams = (topic: string) => () =>
  (MODAL_PATTERNS[topic] ?? []).map((p) => ({ slug: p.slug }));
