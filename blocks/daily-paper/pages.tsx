import type { ReactNode } from "react";
import s from "./daily-paper.module.css";
import { notices, type Story, type StoryId, stories, tides } from "./stories";

/** One printed page. Which one lies on top is decided by the paper, so these attributes never change here. */
function Page({ n, children }: { n: number; children: ReactNode }) {
  return (
    <section
      className={s.page}
      data-page={n}
      data-side={n % 2 ? "right" : "left"}
      data-lies={n === 1 ? "top" : "away"}
      inert={n !== 1}
      aria-label={["Front page", "Page 2", "Page 3", "Back page"][n - 1]}
    >
      {children}
    </section>
  );
}

function Piece({ id, look, picture }: { id: StoryId; look: "loud" | "plain"; picture?: boolean }) {
  const story: Story = stories[id];
  return (
    <article
      className={s.story}
      data-story={id}
      data-look={look}
      data-picture={picture || undefined}
    >
      {picture && story.picture && (
        <img
          src={story.picture.src}
          alt={story.picture.alt}
          width={1200}
          height={800}
          className={s.picture}
        />
      )}
      <h2 className={s.head}>
        <button type="button" aria-haspopup="dialog">
          {story.head}
        </button>
      </h2>
      <p className={s.excerpt}>
        {story.text[0]} <span className={s.more}>Read on</span>
      </p>
    </article>
  );
}

function Folio({ n, name }: { n: number; name: string }) {
  return (
    <p className={s.folio}>
      <span>{n}</span>
      <span>{name}</span>
    </p>
  );
}

export function FrontPage({ date }: { date: string }) {
  return (
    <Page n={1}>
      <header className={s.mast}>
        <h1>The Morning Gull</h1>
        <p>
          <span>{date}</span>
          <span>Pellwick harbour</span>
        </p>
      </header>
      <Piece id="ferry" look="loud" picture />
      <div className={s.pair}>
        <Piece id="bell" look="plain" />
        <Piece id="gull" look="plain" />
      </div>
    </Page>
  );
}

export function LeftPage() {
  return (
    <Page n={2}>
      <Folio n={2} name="Harbour" />
      <Piece id="nets" look="loud" picture />
      <table className={s.tides}>
        <caption>Tides at the quay steps</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Low</th>
            <th scope="col">High</th>
            <th scope="col">Low</th>
          </tr>
        </thead>
        <tbody>
          {tides.map((t) => (
            <tr key={t.day}>
              <th scope="row">{t.day}</th>
              <td>{t.low}</td>
              <td>{t.high}</td>
              <td>{t.next}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Page>
  );
}

export function RightPage() {
  return (
    <Page n={3}>
      <Folio n={3} name="Town" />
      <Piece id="bench" look="loud" />
      <Piece id="bread" look="plain" picture />
    </Page>
  );
}

export function BackPage() {
  return (
    <Page n={4}>
      <Folio n={4} name="Water" />
      <Piece id="sails" look="loud" picture />
      <dl className={s.notices}>
        {notices.map((n) => (
          <div key={n.head}>
            <dt>{n.head}</dt>
            <dd>{n.text}</dd>
          </div>
        ))}
      </dl>
    </Page>
  );
}
