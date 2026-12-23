import { BlockSeo } from "../block-seo";
import { SourceLink } from "../source-link";

export default function HeroesLayout({ children }: LayoutProps<"/blocks/heroes">) {
  return (
    <>
      <BlockSeo />
      {children}
      <SourceLink />
    </>
  );
}
