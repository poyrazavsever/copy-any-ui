import { ArrowRight, Phone } from "lucide-react";
import { Manrope } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { Asks } from "./asks";
import { HeroDog } from "./hero-dog";
import { Logo, Nav } from "./nav";
import { Peek } from "./peek";
import { Services } from "./services";
import s from "./vet.module.css";
import { AskFor, VisitForm } from "./visit-form";

const face = Manrope({ subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata = blockMetadata("pages", "vet");

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#201512",
  "--page-muted": "#65554e",
  "--page-accent": "#8a2a12",
  "--page-accent-fg": "#ffffff",
  "--page-ember": "#6b1c0d",
  "--page-burnt": "#a94a18",
  "--page-amber": "#cc7a2e",
  "--page-sand": "#ece4da",
  "--page-blush": "#e2cfc3",
  "--page-line": "#c9b9ad",
  "--page-brown": "#33201b",
  "--page-brown-soft": "#54403a",
  "--page-brown-muted": "#d3c3ba",
  "--page-shade": "rgba(38, 14, 6, 0.62)",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

// Photos: Unsplash, cut out and graded by hand.
// dog: photo-1765817345131-fc0c44f1b89b
// collie: photo-1758126395835-a3ebb96b1142
// tabby: photo-1597838816882-4435b1977fbe
// lop: photo-1721996926079-3d517e12019a
// peek-cat: photo-1516139008210-96e45dccd83b
// peek-shepherd: photo-1589391225598-c7f9bddf7d72
// peek-puppy: photo-1630879543794-b5341dc02d99
// room-dogs: photo-1743506444917-38047eabb60a
// room-cats: photo-1740841240708-0451c60fdbe7
// s-jabs: photo-1786360336866-fff2d36cc055
// s-tests: photo-1601056317821-ecf6c33dc704
// s-teeth: photo-1658337921250-10578c1372fa
// s-surgery: photo-1568923322558-c1e45b32c888
// s-coat: photo-1664658857429-70483bd7ae82
// v-cats: photo-1579272462707-4532dc1a0a13
// v-dogs: photo-1785757627682-89d0031d38bd
// v-small: photo-1689772133145-2925c98d7a35
const FIRST = [
  {
    kind: "Dog",
    title: "Dogs",
    text: "We start on the floor with a biscuit. The table comes later, if at all.",
    price: "£48",
    src: "collie",
    size: [900, 678],
    alt: "A white and tan collie in profile",
  },
  {
    kind: "Cat",
    title: "Cats",
    text: "Out of the basket in their own time.",
    price: "£48",
    src: "tabby",
    size: [680, 783],
    alt: "A long-haired tabby cat looking up",
  },
  {
    kind: "Rabbit",
    title: "Rabbits",
    text: "Weighed in a salad bowl, on a towel.",
    price: "£39",
    src: "lop",
    size: [640, 874],
    alt: "A lop-eared rabbit sitting upright",
  },
];

const ROOMS = [
  {
    word: "wag",
    title: "Dogs wait by the garden door",
    text: "Wide benches, a water bowl on every corner, and a gate to the grass.",
    src: "room-dogs",
    size: [1160, 980],
    alt: "A black and white dog in front of a pale blue wall",
  },
  {
    word: "purr",
    title: "Cats wait upstairs, where it is quiet",
    text: "High shelves for the baskets. No dog has ever been up there.",
    src: "room-cats",
    size: [1160, 1120],
    alt: "A white Persian cat with a stern face on a chair by an orange wall",
  },
];

const VETS = [
  [
    "Ines",
    "Dr. Ines Okafor",
    "Cats, and anything that hides",
    "v-cats",
    "A Siamese cat glancing sideways",
  ],
  [
    "Tom",
    "Dr. Tom Varga",
    "Big dogs, old dogs, sore knees",
    "v-dogs",
    "A wrinkled brown dog with its head tilted",
  ],
  [
    "Maren",
    "Dr. Maren Lind",
    "Rabbits, hens and small things",
    "v-small",
    "A silver rabbit with tall ears",
  ],
];

export default function VetPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <Nav />
      <main>
        <section className={s.hero} aria-labelledby="hero-title">
          <HeroDog />
          <div className={s.lead}>
            <h1 id="hero-title">Vets who sit on the floor</h1>
            <p>
              A small practice in Bedminster, Bristol, for dogs, cats, rabbits and the people who
              worry about them.
            </p>
          </div>
          <a href="#first" className={s.round}>
            Your first visit
          </a>
          <a href="tel:+441175550163" className={s.call}>
            <Phone aria-hidden="true" />
            <span>Something wrong tonight? A vet picks up.</span>
            <b>0117 555 0163</b>
          </a>
        </section>

        <section className={s.first} id="first" aria-labelledby="first-title">
          <h2 id="first-title">Everyone gets the same unhurried half hour</h2>
          <ul>
            {FIRST.map(({ kind, title, text, price, src, size, alt }) => (
              <li key={kind}>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <AskFor kind={kind}>
                    First visit {price}
                    <ArrowRight aria-hidden="true" />
                  </AskFor>
                </div>
                {/* biome-ignore lint/performance/noImgElement: a block is one file with plain images */}
                <img
                  src={`/pages/vet/${src}.webp`}
                  alt={alt}
                  width={size[0]}
                  height={size[1]}
                  loading="lazy"
                />
              </li>
            ))}
          </ul>
        </section>

        <section className={s.services} id="services" aria-labelledby="services-title">
          <Peek
            src="/pages/vet/peek-shepherd.webp"
            width={520}
            height={430}
            className={s.shepherd}
          />
          <Services />
        </section>

        <section className={s.rooms} id="rooms" aria-labelledby="rooms-title">
          <h2 id="rooms-title">Two waiting rooms, so nobody has to meet</h2>
          <ul>
            {ROOMS.map(({ word, title, text, src, size, alt }) => (
              <li key={word}>
                {/* biome-ignore lint/performance/noImgElement: a block is one file with plain images */}
                <img
                  src={`/pages/vet/${src}.webp`}
                  alt={alt}
                  width={size[0]}
                  height={size[1]}
                  loading="lazy"
                />
                <span aria-hidden="true">{word}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.vets} id="vets" aria-labelledby="vets-title">
          <h2 id="vets-title">Three vets, and the patients who picked them</h2>
          <ul>
            {VETS.map(([short, name, about, src, alt]) => (
              <li key={short}>
                {/* biome-ignore lint/performance/noImgElement: a block is one file with plain images */}
                <img
                  src={`/pages/vet/${src}.webp`}
                  alt={alt}
                  width={720}
                  height={900}
                  loading="lazy"
                />
                <div>
                  <h3>{name}</h3>
                  <p>{about}</p>
                  <AskFor vet={short}>Ask for {short}</AskFor>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.asks} id="asks" aria-labelledby="asks-title">
          <div className={s.pillow}>
            <h2 id="asks-title">Things you can ask us</h2>
            <Asks />
            <span aria-hidden="true">
              <i>ask</i>
              <i>away</i>
            </span>
          </div>
          <Peek src="/pages/vet/peek-puppy.webp" width={620} height={494} className={s.puppy} />
        </section>
      </main>

      <footer className={s.footer} id="visit">
        <Peek src="/pages/vet/peek-cat.webp" width={560} height={260} className={s.cat} />
        <div className={s.top}>
          <Logo />
          <h2>Tell us who is coming</h2>
        </div>
        <div className={s.columns}>
          <VisitForm />
          <address>
            <h3>Where we are</h3>
            <p>
              31 Mossop Lane, Bedminster
              <br />
              Bristol BS3
            </p>
            <p>
              Mon to Fri, 8:00 to 19:00
              <br />
              Sat, 9:00 to 14:00
            </p>
            <a href="mailto:hello@heelandhay.example">hello@heelandhay.example</a>
            <a className={s.big} href="tel:+441175550163">
              0117 555 0163
            </a>
          </address>
        </div>
        <div className={s.end}>
          <span>Heel & Hay, 2026</span>
          <a href="#services">Services</a>
          <a href="#vets">Our vets</a>
          <a href="#top">Back to top</a>
        </div>
      </footer>
    </div>
  );
}
