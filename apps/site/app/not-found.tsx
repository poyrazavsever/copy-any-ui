import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="mx-auto grid max-w-xl place-items-center gap-4 px-5 py-32 text-center">
      <p className="font-mono text-sm text-muted-foreground">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">This page doesn't fit.</h1>
      <p className="text-muted-foreground">It may have moved, or never existed.</p>
      <Button nativeButton={false} render={<Link href="/" />}>
        Back to drapeui
      </Button>
    </div>
  );
}
