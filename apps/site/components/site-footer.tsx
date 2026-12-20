import Link from "next/link";
import { NPM, REPO } from "@/lib/designs";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/designs", label: "Designs" },
      { href: "/docs", label: "Get started" },
      { href: "/docs#commands", label: "Commands" },
      { href: "/docs#agents", label: "With your agent" },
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
    <footer className="border-t">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-[1fr_auto_auto] sm:gap-16">
        <div className="max-w-xs space-y-3">
          <p className="flex items-center gap-2 font-semibold tracking-tight">
            {/* biome-ignore lint/performance/noImgElement: a small static SVG */}
            <img src="/brand/icon.svg" alt="" width={22} height={22} />
            drapeui
          </p>
          <p className="text-sm text-muted-foreground">
            Drape any design over your app. Open source, MIT licensed.
          </p>
        </div>
        {columns.map((c) => (
          <div key={c.title} className="space-y-3 text-sm">
            <p className="font-medium">{c.title}</p>
            <ul className="space-y-2">
              {c.links.map((l) => (
                <li key={l.label}>
                  {l.href.startsWith("/") ? (
                    <Link
                      href={l.href}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  ) : (
                    <a
                      href={l.href}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
