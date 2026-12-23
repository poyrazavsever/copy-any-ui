import Link from "next/link";
import { CopyCommand } from "@/components/copy-command";
import { Code, Doc, H2, Table } from "@/components/docs/doc";
import { docMetadata } from "@/lib/doc-seo";

export const metadata = docMetadata("/docs/ui-kits");

export default function Page() {
  return (
    <Doc
      href="/docs/ui-kits"
      toc={[
        { id: "kits", label: "The kits" },
        { id: "choose", label: "Choose one yourself" },
        { id: "dark", label: "Dark mode" },
        { id: "setup", label: "Kits that need a step" },
        { id: "none", label: "Without a kit" },
      ]}
    >
      <p>
        drapeui looks at your <code>components.json</code>, <code>package.json</code> and stylesheet
        to see which UI kit you use, then writes the theme in the variables that kit already reads.
        Every kit gets the same colours, contrast checks, motion and fonts.
      </p>

      <H2 id="kits">The kits</H2>
      <Table
        head={["Kit", "--for", "What drapeui sets"]}
        rows={[
          ["shadcn/ui", "shadcn", "Colours, radius, type scale and component sizes"],
          ["Tailwind CSS v4", "tailwind", "Utilities such as bg-primary, radius and type scale"],
          ["daisyUI 5", "daisyui", "The light and dark themes"],
          ["HeroUI 3", "heroui", "Theme variables, form fields included"],
          ["Nuxt UI 4", "nuxt-ui", "The --ui-* colours and radius"],
          ["Radix Themes 3", "radix-themes", "Accent and grey scales, panels and radius"],
          ["Mantine", "mantine", "Primary colour, text, surfaces, borders and radius"],
          ["MUI", "mui", "Palette, shape and fonts"],
          ["Chakra UI 3", "chakra", "Semantic colours, radii and fonts"],
          ["Bootstrap 5.3", "bootstrap", "The --bs-* variables, buttons and form controls"],
          ["No kit", "css", "Plain CSS variables, no Tailwind needed"],
        ]}
      />
      <p>
        The Vue and Svelte versions of shadcn use the same variables as the React one, so{" "}
        <code>shadcn</code> covers them too. Success, warning and info colours stay your kit's own.
      </p>

      <H2 id="choose">Choose one yourself</H2>
      <p>
        If your project has two kits, or drapeui picks the wrong one, name it. drapeui remembers the
        choice the next time you apply a design.
      </p>
      <CopyCommand command="npx drapeui apply harbor --for daisyui" />
      <p>
        The stylesheet works the same way: <code>--css src/theme.css</code> says where to write. For
        a kit without Tailwind the file can be a new one. Import it after the kit's own CSS.
      </p>

      <H2 id="dark">Dark mode</H2>
      <p>The theme follows the switch your kit already has.</p>
      <Table
        head={["Kit", "Dark when"]}
        rows={[
          ["shadcn/ui", "The dark class"],
          ["HeroUI", 'The dark class or data-theme="dark"'],
          ["Nuxt UI", "The dark class"],
          ["Radix Themes", "The dark class or its dark appearance"],
          ["Chakra UI", "The dark class"],
          ["Tailwind CSS", "Your dark variant says so; without one, the system is dark"],
          ["daisyUI", 'data-theme="dark", or the system is dark and your themes allow it'],
          ["Mantine", "Its colour scheme is dark"],
          ["MUI", "The dark class or data-mui-color-scheme"],
          ["Bootstrap", 'data-bs-theme="dark"'],
          ["Plain CSS", 'The system is dark, a dark class or data-theme="dark"'],
        ]}
      />
      <p>
        For Tailwind, daisyUI, MUI and plain CSS you can decide it yourself:{" "}
        <code>--dark media</code> follows the system setting, <code>--dark class</code> waits for
        your app's own switch.
      </p>

      <H2 id="setup">Kits that need a step</H2>
      <p>
        <strong>MUI</strong> only reads CSS variables when you turn them on. If its dark mode
        follows the system, which is MUI's default, add <code>--dark media</code> as well.
      </p>
      <Code title="theme.ts">{`const theme = createTheme({
  cssVariables: true,
  colorSchemes: { light: true, dark: true },
});`}</Code>
      <p>
        <strong>Mantine</strong>: leave <code>primaryColor</code> unset. drapeui colours the default
        one, so buttons, badges and switches follow the design.
      </p>
      <p>
        <strong>HeroUI</strong> leaves the page itself unpainted. Put{" "}
        <code>bg-background text-foreground</code> on your <code>body</code>.
      </p>

      <H2 id="none">Without a kit</H2>
      <p>
        With <code>--for css</code>, drapeui writes the design as plain variables and sets the
        page's background, text colour and font. Use the variables in your own CSS. Their names are
        listed in <Link href="/docs/mapping">what gets mapped</Link>.
      </p>
      <Code title="button.css">{`.button {
  background: var(--primary);
  color: var(--primary-foreground);
  border-radius: var(--radius);
}`}</Code>
    </Doc>
  );
}
