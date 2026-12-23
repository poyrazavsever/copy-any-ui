import Link from "next/link";
import { Doc, H2, Table } from "@/components/docs/doc";
import { docMetadata } from "@/lib/doc-seo";

export const metadata = docMetadata("/docs/mapping");

export default function Page() {
  return (
    <Doc
      href="/docs/mapping"
      toc={[
        { id: "colours", label: "Colours" },
        { id: "contrast", label: "Contrast" },
        { id: "motion", label: "Motion" },
        { id: "fonts", label: "Fonts" },
        { id: "components", label: "Components" },
      ]}
    >
      <H2 id="colours">Colours</H2>
      <p>
        Colours are set for light and dark mode. When the design names a colour for a role, drapeui
        uses it; when it doesn't, it derives one from the design's own palette.
      </p>
      <p>
        These are the names with shadcn/ui, Tailwind and plain CSS. Other{" "}
        <Link href="/docs/ui-kits">UI kits</Link> get the same values under their own names.
      </p>
      <Table
        head={["In your DESIGN.md", "In your app"]}
        rows={[
          ["canvas, background", "--background"],
          ["ink, foreground, text", "--foreground, --card-foreground, …"],
          ["primary, on-primary", "--primary, --primary-foreground"],
          ["surface-soft, canvas-soft", "--secondary, --muted, --accent"],
          ["ink-muted, muted", "--muted-foreground"],
          ["hairline, border", "--border, --input"],
          ["error, danger", "--destructive"],
          ["rounded.md, button-primary.rounded", "--radius"],
          ["motion.*", "transition defaults, --dui-*, drape-* utilities"],
          ["typography.*.fontFamily", "--font-sans, --font-heading, --font-mono"],
        ]}
      />

      <H2 id="contrast">Contrast</H2>
      <p>
        Text pairs meet WCAG AA (4.5:1); focus rings and charts reach 3:1. When a pair falls short,
        only its lightness moves, so the hue the designer chose stays. The report lists every colour
        it moved.
      </p>

      <H2 id="motion">Motion</H2>
      <p>
        drapeui uses the design's motion tokens when it has them, and otherwise picks a calm, lively
        or springy feel from how the design describes itself. With Tailwind, the default transition
        timing is retuned. Three classes, <code>drape-hover</code>, <code>drape-press</code> and{" "}
        <code>drape-enter</code>, add more where you want it. Reduced-motion settings are respected.
        For more, see the <Link href="/motion">motion recipes</Link>.
      </p>

      <H2 id="fonts">Fonts</H2>
      <p>
        Open fonts are used as they are; proprietary ones get a close open stand-in, such as Söhne →
        Inter or Canela → Fraunces, chosen from 2,300 fonts on Fontsource. They're self-hosted
        through npm, or loaded from Google Fonts with <code>--fonts google</code>.
      </p>

      <H2 id="components">Components</H2>
      <p>
        With shadcn/ui, heights, corners and depth reach buttons, inputs, cards and badges through{" "}
        <code>[data-slot]</code> rules, the hooks shadcn/ui already puts on its components. Your
        component files never change.
      </p>
    </Doc>
  );
}
