import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { RecipeLink } from "@/components/recipe-link";
import { breadcrumbLd, itemListLd } from "@/lib/seo";
import { TOPICS } from "./topics";

/** One topic's patterns as a list; every topic index page renders this. */
export function TopicIndex({ topic }: { topic: string }) {
  const t = TOPICS.find((x) => x.key === topic);
  if (!t) notFound();
  const items = t.items.filter((i) => !i.anti);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd
        graph={[
          breadcrumbLd([
            ["Motion", "/motion"],
            [t.name, `/motion/${t.key}`],
          ]),
          itemListLd(
            `${t.name} motion`,
            items.map((i) => ({ title: i.title, path: `/motion/${t.key}/${i.slug}` })),
          ),
        ]}
      />
      <div className="mx-auto max-w-4xl px-5 py-20">
        <a href="/motion" className="label text-muted-foreground hover:text-foreground">
          ← All motion
        </a>
        <h1 className="mt-4 text-4xl tracking-tight">{t.name}</h1>
        <ul className="mt-10 divide-y border-y">
          {items.map((p) => (
            <li key={p.slug}>
              <RecipeLink
                topic={t.key}
                slug={p.slug}
                className="group grid gap-1 py-5 transition-colors sm:grid-cols-[14rem_1fr] sm:gap-6"
              >
                <span className="font-medium group-hover:text-primary">{p.title}</span>
                <span className="text-sm text-muted-foreground">{p.hint}</span>
              </RecipeLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
