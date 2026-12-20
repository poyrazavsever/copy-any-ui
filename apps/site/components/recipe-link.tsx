import Link from "next/link";
import type { ComponentProps } from "react";
import { MODAL_TOPICS } from "@/app/(site)/motion/modal-topics";

/**
 * A link to one motion demo. Demos that work in a modal use a client-side Link, which the
 * @modal slot intercepts; scroll, entrance and transition demos need the whole page, so they
 * get a plain <a>, a full navigation that is never intercepted.
 */
export function RecipeLink({
  topic,
  slug,
  ...props
}: Omit<ComponentProps<"a">, "href"> & { topic: string; slug: string }) {
  const href = `/motion/${topic}/${slug}`;
  if (MODAL_TOPICS.has(topic)) return <Link href={href} scroll={false} {...props} />;
  return <a href={href} {...props} />;
}
