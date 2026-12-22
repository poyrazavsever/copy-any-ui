import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function SiteLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <div data-ink className="dark flex min-h-svh flex-col bg-[var(--ink)] text-foreground">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      {modal}
    </div>
  );
}
