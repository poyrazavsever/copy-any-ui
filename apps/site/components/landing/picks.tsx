import Link from "next/link";

// Our four favourites, each as a 16:9 still of its first screen in public/home.
const picks = [
  { slug: "dentist", type: "pages", name: "Dentist landing page" },
  { slug: "realestate", type: "pages", name: "Estate agent landing page" },
  { slug: "devtool", type: "pages", name: "Dev tool landing page" },
  { slug: "ascii-horizon", type: "heroes", name: "ASCII horizon hero" },
] as const;

/** Two rows of blocks rising out of the hero's horizon. */
export function Picks() {
  return (
    <section
      aria-label="Landing pages"
      className="dark relative isolate bg-[var(--ink)] text-white"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(to bottom, #0b2a6b 0%, #071a45 35%, var(--ink) 100%), radial-gradient(ellipse 60% 60% at 50% 0%, rgb(86 175 248 / 0.35), transparent)",
          backgroundBlendMode: "screen",
        }}
      />
      <ul className="mx-auto grid max-w-7xl grid-cols-1 gap-3 px-5 pt-12 [mask-image:linear-gradient(to_bottom,transparent,#000_6rem,#000_calc(100%_-_7rem),transparent)] sm:grid-cols-2 sm:gap-4">
        {picks.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/blocks/${p.type}/${p.slug}`}
              className="group block aspect-video overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10 outline-none ring-inset focus-visible:ring-3 focus-visible:ring-[var(--sky)]"
            >
              {/* biome-ignore lint/performance/noImgElement: a fixed-size still, already sized and compressed */}
              <img
                src={`/home/${p.slug}.webp`}
                alt={p.name}
                width={1280}
                height={720}
                loading="lazy"
                className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
