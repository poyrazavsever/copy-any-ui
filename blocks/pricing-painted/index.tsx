import { Newsreader, Onest } from "next/font/google";
import { Meadow } from "./meadow";
import { type Group, type Plan, Plans } from "./plans";
import s from "./pricing-painted.module.css";

const serif = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-painted-serif" });
const sans = Onest({ subsets: ["latin"], variable: "--font-painted-sans" });

const plans: Plan[] = [
  {
    name: "Shop bell",
    monthly: 24,
    yearly: 20,
    pitch: "For the shop that misses a few calls while serving.",
    cta: "Start with Shop bell",
    features: [
      "40 calls a month",
      "Weekdays, 8 to 6",
      "Your own greeting",
      "Messages by text or email",
    ],
  },
  {
    name: "Front desk",
    monthly: 60,
    yearly: 50,
    pitch: "For a busy counter and a phone that never stops.",
    cta: "Start with Front desk",
    features: [
      "150 calls a month",
      "Every day, 7 to 9",
      "Bookings in your diary",
      "Urgent calls put through",
    ],
  },
  {
    name: "Night and day",
    monthly: 120,
    yearly: 100,
    pitch: "For locksmiths, vets and anyone rung at 3 am.",
    cta: "Start with Night and day",
    features: ["400 calls a month", "Day and night", "Orders and returns", "The same three people"],
  },
];

const groups: Group[] = [
  {
    name: "Calls",
    rows: [
      { label: "Included each month", values: ["40", "150", "400"] },
      { label: "Every call after that", values: ["90p", "70p", "50p"] },
      { label: "Hours", values: ["Weekdays, 8 to 6", "Every day, 7 to 9", "Day and night"] },
      { label: "Spam calls counted", values: [false, false, false] },
    ],
  },
  {
    name: "What we do on the phone",
    rows: [
      { label: "Take a message", values: [true, true, true] },
      { label: "Put urgent calls through", values: [false, true, true] },
      { label: "Book into your diary", values: [false, true, true] },
      { label: "Take orders and returns", values: [false, false, true] },
    ],
  },
  {
    name: "Who picks up",
    rows: [
      { label: "People who know your shop", values: ["Our team", "A team of six", "Same three"] },
      { label: "Phone numbers", values: ["1", "2", "5"] },
      { label: "Notice to leave", values: ["30 days", "30 days", "30 days"] },
    ],
  },
];

const questions = [
  {
    q: "Do I have to change my number?",
    a: "No. You forward your line to us when you want cover, and stop when you don’t. It takes one short code on any phone.",
  },
  {
    q: "What do callers hear?",
    a: "Your shop’s name and a person. We write the greeting with you and read it the way you would say it.",
  },
  {
    q: "What if I go over my calls?",
    a: "We keep answering. Each extra call has a fixed price, and we text you before the first one.",
  },
  {
    q: "Can I move between plans?",
    a: "Any day of the month. We work out the difference to the day and put it on the next bill.",
  },
];

export default function PricingPaintedPage() {
  return (
    <div className={`${s.root} ${serif.variable} ${sans.variable}`}>
      <header className={s.top}>
        <a href="#plans" className={s.brand}>
          Tansy
        </a>
        <a href="tel:+442079460182" className={s.tel}>
          020 7946 0182
        </a>
      </header>
      <main id="plans">
        <h1 className={s.title}>
          Someone always picks up.
          <span>Even when you can’t.</span>
        </h1>
        <Plans plans={plans} groups={groups} />
        <section className={s.questions} aria-labelledby="questions-title">
          <h2 id="questions-title" className={s.heading}>
            Asked over the counter
          </h2>
          <dl>
            {questions.map((item) => (
              <div key={item.q}>
                <dt>{item.q}</dt>
                <dd>{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <footer className={s.end}>
        <p className={s.last}>
          Ring us and hear it for yourself.
          <a href="tel:+442079460182">020 7946 0182</a>
        </p>
        <Meadow />
      </footer>
    </div>
  );
}
