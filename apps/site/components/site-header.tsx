import Link from "next/link";
import { REPO } from "@/lib/designs";
import { GitHubIcon } from "./icons";
import { TextRoll } from "./motion/text-roll";

const links = [
  { href: "/designs", label: "Designs" },
  { href: "/motion", label: "Motion" },
  { href: "/benchmarks", label: "Benchmarks" },
  { href: "/docs", label: "Docs" },
  { href: "/#agents", label: "Agents" },
];

/** Dark glass over every page: the marketing pages open on an ink hero. */
export function SiteHeader() {
  return (
    <header
      data-site-chrome
      className="dark sticky top-0 z-40 border-b border-white/[0.06] bg-[var(--ink)]/70 text-white backdrop-blur-xl"
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-5 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex items-center gap-2 text-[15px] font-medium tracking-tight">
          {/* biome-ignore lint/performance/noImgElement: a small static SVG */}
          <img src="/brand/icon.svg" alt="" width={24} height={24} className="size-6" />
          drapeui
        </Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="label text-white/60 transition-colors hover:text-white"
            >
              <TextRoll text={l.label} />
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-2">
          <a
            href={REPO}
            className="label hidden items-center gap-2 rounded-md px-2.5 py-1.5 text-white/60 transition-colors hover:text-white sm:inline-flex"
          >
            <GitHubIcon className="size-3.5" /> GitHub
          </a>
          <Link
            href="/docs"
            className="label inline-flex h-8 items-center rounded-md bg-white px-3 text-[var(--ink)] transition-colors hover:bg-white/85"
          >
            Get started
          </Link>
        </div>
      </div>
      <nav
        className="flex gap-6 overflow-x-auto px-5 pb-2.5 md:hidden"
        aria-label="Main, small screens"
      >
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="label shrink-0 text-white/60 hover:text-white"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
