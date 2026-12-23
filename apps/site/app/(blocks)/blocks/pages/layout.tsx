import { BlockSeo } from "../block-seo";
import { SourceLink } from "../source-link";

export default function PagesLayout({ children }: LayoutProps<"/blocks/pages">) {
  return (
    <>
      <BlockSeo />
      {children}
      <SourceLink />
    </>
  );
}
