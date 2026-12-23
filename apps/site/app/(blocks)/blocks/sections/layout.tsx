import { SourceLink } from "../source-link";

export default function SectionsLayout({ children }: LayoutProps<"/blocks/sections">) {
  return (
    <>
      {children}
      <SourceLink />
    </>
  );
}
