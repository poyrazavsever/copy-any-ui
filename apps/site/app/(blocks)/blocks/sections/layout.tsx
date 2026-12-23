import { BlockSeo } from "../block-seo";
import { SourceLink } from "../source-link";

export default function SectionsLayout({ children }: LayoutProps<"/blocks/sections">) {
  return (
    <>
      <BlockSeo />
      {children}
      <SourceLink />
    </>
  );
}
