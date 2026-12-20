export interface DocPage {
  href: string;
  title: string;
  description: string;
}

export interface DocGroup {
  title: string;
  pages: DocPage[];
}

/** Every docs page, in reading order. The sidebar, prev/next links and the sitemap use it. */
export const DOC_GROUPS: DocGroup[] = [
  {
    title: "Get started",
    pages: [
      {
        href: "/docs/introduction",
        title: "Introduction",
        description: "What drapeui does, and what it leaves alone.",
      },
      {
        href: "/docs/installation",
        title: "Installation",
        description: "What your project needs before the first apply.",
      },
      {
        href: "/docs/apply",
        title: "Apply a design",
        description: "From the gallery, a file, a link or awesome-design-md.",
      },
      {
        href: "/docs/preview-and-undo",
        title: "Preview and undo",
        description: "See the diff first; put the stylesheet back any time.",
      },
    ],
  },
  {
    title: "Reference",
    pages: [
      {
        href: "/docs/commands",
        title: "Commands",
        description: "Every command and option of the CLI.",
      },
      {
        href: "/docs/mapping",
        title: "What gets mapped",
        description: "How DESIGN.md tokens become shadcn/ui variables.",
      },
      {
        href: "/docs/lint",
        title: "Check a DESIGN.md",
        description: "Errors, warnings and contrast, in CI or by hand.",
      },
      {
        href: "/docs/library",
        title: "Library",
        description: "Everything the CLI does, from @drapeui/core.",
      },
    ],
  },
  {
    title: "AI",
    pages: [
      {
        href: "/docs/agents",
        title: "Agent Skills",
        description: "Teach your coding agent drapeui, motion and art direction.",
      },
    ],
  },
];

export const DOC_PAGES = DOC_GROUPS.flatMap((g) => g.pages);

export function docNeighbours(href: string) {
  const i = DOC_PAGES.findIndex((p) => p.href === href);
  return { prev: DOC_PAGES[i - 1], next: DOC_PAGES[i + 1], page: DOC_PAGES[i] };
}
