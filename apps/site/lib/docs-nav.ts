export interface DocPage {
  href: string;
  title: string;
  /** One line for the page itself, the sidebar and the next link. */
  description: string;
  /** A fuller sentence for search results and link previews. */
  search: string;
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
        search:
          "drapeui reads a DESIGN.md and dresses your app in it: colours for light and dark mode, contrast, radius, motion and fonts. Your components stay as they are.",
      },
      {
        href: "/docs/installation",
        title: "Installation",
        description: "What your project needs before the first apply.",
        search:
          "What drapeui needs to run: a project with a stylesheet, Node.js 22 or newer, and Tailwind CSS v4 if you use Tailwind. Run it with npx, nothing to install.",
      },
      {
        href: "/docs/apply",
        title: "Apply a design",
        description: "From the gallery, a file, a link or awesome-design-md.",
        search:
          "Apply a theme to your app from the drapeui gallery, a DESIGN.md file, any public link or awesome-design-md, and see what gets written.",
      },
      {
        href: "/docs/ui-kits",
        title: "UI kits",
        description: "shadcn/ui, Tailwind, daisyUI, MUI and seven more.",
        search:
          "Use drapeui with shadcn/ui, Tailwind CSS, daisyUI, HeroUI, Nuxt UI, Radix Themes, Mantine, MUI, Chakra UI, Bootstrap or plain CSS.",
      },
      {
        href: "/docs/preview-and-undo",
        title: "Preview and undo",
        description: "See the diff first; put the stylesheet back any time.",
        search:
          "Preview a theme as a diff with --dry-run, see where every value came from with --explain, and put your stylesheet back with drapeui undo.",
      },
    ],
  },
  {
    title: "Blocks",
    pages: [
      {
        href: "/docs/blocks",
        title: "Add a block",
        description: "Copy a landing page, hero or section into your project.",
        search:
          "Copy a landing page, hero or website section into your Next.js project with npx drapeui add, code and pictures included, or with the shadcn CLI.",
      },
      {
        href: "/docs/image-credits",
        title: "Image credits",
        description: "Where every picture comes from, and its licence.",
        search:
          "The source, author and licence of every picture in the drapeui landing pages, hero sections and sections, all free for commercial use.",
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
        search:
          "Every drapeui command and option: apply, add, undo and lint, with --for, --dry-run, --explain, --fonts, --force and --cwd, plus examples to copy.",
      },
      {
        href: "/docs/mapping",
        title: "What gets mapped",
        description: "How DESIGN.md tokens become theme variables.",
        search:
          "How DESIGN.md tokens become CSS variables: colours in both modes, contrast that meets WCAG AA, corner radius, motion and fonts.",
      },
      {
        href: "/docs/lint",
        title: "Check a DESIGN.md",
        description: "Errors, warnings and contrast, in CI or by hand.",
        search:
          "Check a DESIGN.md with npx drapeui lint: errors, warnings and contrast problems, by hand or on every pull request in GitHub Actions.",
      },
      {
        href: "/docs/library",
        title: "Library",
        description: "Everything the CLI does, from @drapeui/core.",
        search:
          "Use @drapeui/core in your own tool: load a DESIGN.md, map it to colours, motion and fonts, and render the CSS for your UI kit.",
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
        search:
          "Agent Skills that teach Claude Code, Codex, Cursor, Gemini CLI and GitHub Copilot to restyle an app, add motion and direct the design.",
      },
    ],
  },
];

export const DOC_PAGES = DOC_GROUPS.flatMap((g) => g.pages);

export function docNeighbours(href: string) {
  const i = DOC_PAGES.findIndex((p) => p.href === href);
  return { prev: DOC_PAGES[i - 1], next: DOC_PAGES[i + 1], page: DOC_PAGES[i] };
}
