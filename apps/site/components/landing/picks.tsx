import Link from "next/link";

// Our four favourites, each as a 16:9 still of its first screen in public/home.
const picks = [
  { slug: "dentist", type: "pages", name: "Dentist landing page" },
  { slug: "realestate", type: "pages", name: "Estate agent landing page" },
  { slug: "devtool", type: "pages", name: "Dev tool landing page" },
  { slug: "ascii-horizon", type: "heroes", name: "ASCII horizon hero" },
] as const;

/**
 * Four blocks that surface in the hero and end inside the next section, so the two read as one.
 * Two rows of two; on a phone, one row to swipe through.
 */
export function Picks() {
  return (
    <ul className="relative mx-auto flex max-w-7xl snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-10 [scrollbar-width:none] sm:-mb-32 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0">
      {picks.map((p) => (
        <li key={p.slug} className="w-[84%] shrink-0 snap-start sm:w-auto">
          <Link
            href={`/blocks/${p.type}/${p.slug}`}
            className="group block aspect-video overflow-hidden rounded-xl bg-[var(--ink)] ring-1 ring-white/10 outline-none ring-inset focus-visible:ring-3 focus-visible:ring-[var(--sky)]"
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
  );
}
