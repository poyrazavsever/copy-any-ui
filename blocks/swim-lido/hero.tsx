import s from "./swim-lido.module.css";

const links = [
  ["Lanes", "#lanes"],
  ["Water", "#water"],
  ["Tickets", "#tickets"],
  ["Lessons", "#lessons"],
  ["Winter", "#winter"],
  ["Visit", "#visit"],
];

export function Hero() {
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.side} data-deck>
        <header className={s.nav}>
          <a href="#top" className={s.brand}>
            Tansy Road Lido
          </a>
          <nav aria-label="Main">
            {links.map(([name, href]) => (
              <a key={href} href={href}>
                {name}
              </a>
            ))}
          </nav>
        </header>
        <div className={s.intro}>
          <p>
            The open-air pool in the middle of Aldermouth. No heating, no roof, one very long lane.
            Swim down.
          </p>
          <a className={s.button} href="#tickets">
            Swim for £6
          </a>
        </div>
      </div>
      <h1 id="hero-title" className={s.giant} data-floor>
        <span data-line>FIFTY</span> <span data-line>METRES</span>
      </h1>
    </section>
  );
}
