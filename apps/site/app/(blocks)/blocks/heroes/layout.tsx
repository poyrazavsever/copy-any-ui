import { SourceLink } from "../source-link";

export default function HeroesLayout({ children }: LayoutProps<"/blocks/heroes">) {
  return (
    <>
      {children}
      <SourceLink />
    </>
  );
}
