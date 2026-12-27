import { Smooch_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./footer-washing.module.css";
import { type Group, Line } from "./line";

const smooch = Smooch_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#4fb7f7",
  "--sec-fg": "#0b2760",
  "--sec-muted": "#0b2760",
  "--sec-accent": "#ff7f66",
  "--sec-accent-fg": "#0b2760",
  "--cloth-white": "#ffffff",
  "--cloth-butter": "#ffe08a",
  "--cloth-coral": "#ff8570",
  "--cloth-grass": "#8fd45c",
  "--peg-wood": "#f3c58b",
  "--font-display": smooch.style.fontFamily,
  "--font-body": smooch.style.fontFamily,
} as CSSProperties;

const groups: Group[] = [
  {
    garment: "dress",
    name: "Repairs",
    links: [
      { label: "Zips, hems", href: "#zips" },
      { label: "Moth holes", href: "#moth-holes" },
      { label: "New linings", href: "#linings" },
    ],
  },
  {
    garment: "shirt",
    name: "Laundry",
    links: [
      { label: "Wash and fold", href: "#wash-and-fold" },
      { label: "Ironed shirts", href: "#shirts" },
      { label: "Duvets", href: "#duvets" },
      { label: "Delicates", href: "#delicates" },
    ],
  },
  {
    garment: "towel",
    name: "Pick-up",
    links: [
      { label: "Book a driver", href: "#driver" },
      { label: "Where we go", href: "#area" },
      { label: "Find my bag", href: "#bag" },
      { label: "Prices", href: "#prices" },
    ],
  },
  {
    garment: "pillow",
    name: "The shop",
    links: [
      { label: "Who we are", href: "#about" },
      { label: "Jobs", href: "#jobs" },
      { label: "Lost socks", href: "#lost-socks" },
      { label: "Contact", href: "#contact" },
    ],
  },
];

export default function FooterWashingSection() {
  return (
    <footer className={s.root} style={theme}>
      <h2 className={s.hidden}>Fairweather, laundry and repairs</h2>
      <Line groups={groups} />
      <p className={s.name} aria-hidden="true">
        Fairweather
      </p>
      <div className={s.ground}>
        <address>
          14 Tanner Row, Wexcombe
          <br />
          The blue door by the bridge
        </address>
        <dl>
          <div>
            <dt>Monday to Friday</dt>
            <dd>7:30 to 19:00</dd>
          </div>
          <div>
            <dt>Saturday</dt>
            <dd>9:00 to 17:00</dd>
          </div>
        </dl>
        <p>
          <a href="tel:+441632960417">01632 960417</a>
          <a href="mailto:hello@fairweather.example">hello@fairweather.example</a>
        </p>
        <p className={s.small}>
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
        </p>
      </div>
    </footer>
  );
}
