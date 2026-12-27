import { hours } from "./lido";
import s from "./swim-lido.module.css";

export function Visit() {
  return (
    <footer id="visit" className={s.visit}>
      <h2>Come as you are, leave wet</h2>
      <div className={s.facts}>
        <dl>
          {hours.map((h) => (
            <div key={h.days}>
              <dt>{h.days}</dt>
              <dd>{h.time}</dd>
            </div>
          ))}
        </dl>
        <address>
          <p>
            2 Tansy Road, Aldermouth
            <br />
            Tram 4 to Bathing Steps
          </p>
          <p>
            <a href="mailto:hello@tansyroad.example">hello@tansyroad.example</a>
            <a href="tel:+441632960148">01632 960148</a>
          </p>
        </address>
      </div>
      <p className={s.last} data-floor aria-hidden="true">
        <span data-line>TURN</span>
      </p>
      <div className={s.wall} data-deck>
        <p>Tansy Road Lido opens 1 May to 19 September 2027</p>
        <a href="#top">Swim back to the start</a>
      </div>
    </footer>
  );
}
