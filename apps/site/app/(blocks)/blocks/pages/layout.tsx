import { SourceLink } from "../source-link";

export default function PagesLayout({ children }: LayoutProps<"/blocks/pages">) {
  return (
    <>
      {children}
      <SourceLink />
    </>
  );
}
