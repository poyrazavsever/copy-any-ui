import Link from "next/link";
import { Fragment } from "react";
import { Doc, H2, Table } from "@/components/docs/doc";
import credits from "@/lib/block-credits.json";
import type { BlockCredit } from "@/lib/block-files";
import { docMetadata } from "@/lib/doc-seo";
import { blocks, SITE_NAME } from "@/lib/seo";

export const metadata = docMetadata("/docs/image-credits");

const GROUPS = [
  { kind: "pages", id: "landing-pages", label: "Landing pages" },
  { kind: "heroes", id: "hero-sections", label: "Hero sections" },
  { kind: "sections", id: "sections", label: "Sections" },
] as const;

const all = credits as Record<string, BlockCredit[]>;

/** Who made it and under what terms. The Unsplash License goes without saying for an Unsplash photo. */
const credit = (c: BlockCredit) =>
  [
    c.author !== SITE_NAME && c.author,
    c.source,
    c.licence !== "Unsplash License" && c.licence !== "Own work" && c.licence,
  ]
    .filter(Boolean)
    .join(", ");

export default function Page() {
  return (
    <Doc
      href="/docs/image-credits"
      toc={[
        { id: "licences", label: "The licences" },
        ...GROUPS.map(({ id, label }) => ({ id, label })),
      ]}
    >
      <H2 id="licences">The licences</H2>
      <Table
        head={["Licence", "What it lets you do"]}
        rows={[
          [
            "Unsplash License",
            "Use and change the photo for free, also commercially. Not allowed: selling it unchanged, or building a competing photo service with it.",
          ],
          ["CC0, Public domain", "Anything, without asking."],
          [
            "AI generated, Own work",
            "Made for drapeui. Use them with the block under the same MIT licence. The people in them aren't real.",
          ],
        ]}
      />
      <p>
        The photos keep these licences; drapeui's MIT licence covers the code. A photo licence
        covers the photo itself, not a brand, building or design that can be recognised in it, so
        check that before you use one to sell something. If you find a picture that shouldn't be
        here, open an issue and it goes.
      </p>

      {GROUPS.map((g) => (
        <section key={g.id}>
          <H2 id={g.id}>{g.label}</H2>
          <ul>
            {blocks
              .filter((b) => b.kind === g.kind && all[b.slug]?.length)
              .map((b) => (
                <li key={b.slug}>
                  <Link href={b.path}>{b.title}</Link>
                  {": "}
                  {all[b.slug]?.map((c, i) => {
                    const photos = c.ref?.match(/photo-[\w-]+/g) ?? [];
                    const url = (id: string) => `https://images.unsplash.com/${id}?w=1200`;
                    return (
                      <Fragment key={`${c.what}${c.ref}`}>
                        {i > 0 && ", "}
                        {photos.length === 1 && photos[0] ? (
                          <a href={url(photos[0])}>{c.what}</a>
                        ) : (
                          c.what
                        )}
                        {photos.length > 1 &&
                          photos.map((id, n) => (
                            <Fragment key={id}>
                              {" "}
                              <a href={url(id)} aria-label={`${c.what}, photo ${n + 1}`}>
                                {n + 1}
                              </a>
                            </Fragment>
                          ))}{" "}
                        ({credit(c)})
                      </Fragment>
                    );
                  })}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </Doc>
  );
}
