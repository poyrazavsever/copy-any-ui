import Link from "next/link";
import { NPM, REPO } from "@/lib/designs";
import { OutlineFill } from "./motion/outline-fill";
import { OutlineMark } from "./outline-mark";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/designs", label: "Designs" },
      { href: "/motion", label: "Motion" },
      { href: "/benchmarks", label: "Benchmarks" },
      { href: "/docs", label: "Docs" },
      { href: "/docs/agents", label: "Agents" },
    ],
  },
  {
    title: "Docs",
    links: [
      { href: "/docs/installation", label: "Installation" },
      { href: "/docs/commands", label: "Commands" },
      { href: "/docs/mapping", label: "What gets mapped" },
      { href: "/docs/library", label: "Library" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: REPO, label: "GitHub" },
      { href: NPM, label: "npm" },
      { href: `${REPO}/blob/main/CONTRIBUTING.md`, label: "Contributing" },
      { href: `${REPO}/blob/main/designs/README.md`, label: "Add a design" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer
      data-site-chrome
      className="dark overflow-hidden border-t border-white/10 bg-[var(--ink)] text-white"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-10 px-5 pt-16 sm:grid-cols-[1fr_auto_auto_auto] sm:gap-16">
        <div className="col-span-2 max-w-xs space-y-3 sm:col-span-1">
          <p className="flex items-center gap-2 font-medium tracking-tight">
            {/* biome-ignore lint/performance/noImgElement: a small static SVG */}
            <img src="/brand/icon.svg" alt="" width={22} height={22} />
            drapeui
          </p>
          <p className="text-sm text-white/50">
            Drape any design over your app. Open source, MIT licensed.
          </p>
        </div>
        {columns.map((c) => (
          <div key={c.title} className="space-y-4">
            <p className="label text-white/60">{c.title}</p>
            <ul className="space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.label}>
                  {l.href.startsWith("/") ? (
                    <Link
                      href={l.href}
                      className="text-white/70 transition-colors hover:text-white"
                    >
                      {l.label}
                    </Link>
                  ) : (
                    <a href={l.href} className="text-white/70 transition-colors hover:text-white">
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {/* The mark and the wordmark together are about 4.05em wide: the type is sized from the
          footer's own width so the pair runs edge to edge at every screen size. */}
      <div className="px-3 pt-16 [container-type:inline-size] sm:px-5">
        <div className="group flex items-center justify-between pb-[0.26em] text-[calc(100cqw/4.12)] leading-[0.9] font-medium tracking-[-0.06em] [--outline-color:rgb(255_255_255/0.3)] [--outline-fill:var(--brand)]">
          <OutlineMark className="size-[0.82em] shrink-0" />
          <OutlineFill href={REPO} className="[--outline-bg:var(--ink)] [--outline-fill:#fff]">
            drapeui
          </OutlineFill>
        </div>
      </div>
      <style href="drapeui-site-footer" precedence="drapeui">{`
        @media (hover: hover) { .group:hover .drape-outline::after { clip-path: inset(-0.4em -0.1em); } }
      `}</style>
    </footer>
  );
}
