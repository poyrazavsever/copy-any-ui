import Link from "next/link";
import { NPM, REPO } from "@/lib/designs";
import { GitHubIcon } from "./icons";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/designs", label: "Designs" },
  { href: "/docs", label: "Docs" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-5">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          {/* biome-ignore lint/performance/noImgElement: a small static SVG */}
          <img src="/brand/icon.svg" alt="" width={26} height={26} className="size-6.5" />
          drapeui
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <a
            href={NPM}
            className="hidden rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground sm:block"
          >
            npm
          </a>
          <a
            href={REPO}
            aria-label="drapeui on GitHub"
            className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
          >
            <GitHubIcon className="size-4.5" />
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
