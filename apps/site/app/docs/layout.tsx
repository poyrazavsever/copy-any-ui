import { DocsSidebar } from "@/components/docs/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";

/** Docs: the sidebar on the page's grey, each page on a white sheet beside it. */
export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className="flex min-h-svh bg-sidebar text-foreground">
      <DocsSidebar />
      <div className="min-w-0 flex-1 p-2 md:pl-0">
        <main className="relative min-h-[calc(100svh-1rem)] overflow-hidden rounded-xl border bg-background shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
          <div className="absolute top-3 right-3 z-10">
            <ThemeToggle />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
