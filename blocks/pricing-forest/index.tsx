import { Instrument_Sans, STIX_Two_Text } from "next/font/google";
import type { Group, Plan } from "./plans";
import s from "./pricing-forest.module.css";
import { Till } from "./till";

const display = STIX_Two_Text({ subsets: ["latin"], variable: "--font-forest-display" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-forest-body" });

const plans: Plan[] = [
  {
    id: "pitch",
    name: "Pitch",
    who: "For weekends and one-off fairs",
    monthly: 0,
    rate: 1.75,
    features: [
      "Tap, chip and phone payments",
      "Money in two working days",
      "Reader for £29, yours to keep",
    ],
  },
  {
    id: "stall",
    name: "Stall",
    who: "For a regular spot",
    monthly: 18,
    rate: 1,
    features: ["Everything in Pitch", "Money the next morning", "One reader on loan, three logins"],
  },
  {
    id: "shop",
    name: "Shop",
    who: "For a door of your own",
    monthly: 48,
    rate: 0.6,
    features: ["Everything in Stall", "Money the same evening", "Two readers on loan, any logins"],
  },
];

const groups: Group[] = [
  {
    name: "What it costs",
    rows: [
      { name: "Each month", values: ["£0", "£18", "£48"] },
      { name: "Each payment", values: ["1.75%", "1%", "0.6%"] },
      { name: "Refunds", values: ["Free", "Free", "Free"] },
      { name: "Card reader", values: ["£29 once", "One on loan", "Two on loan"] },
    ],
  },
  {
    name: "Getting paid",
    rows: [
      { name: "Money in your bank", values: ["Two working days", "Next morning", "Same evening"] },
      { name: "Works with no signal", values: [true, true, true] },
      { name: "Payment links", values: [false, true, true] },
      { name: "Invoices", values: [false, false, true] },
    ],
  },
  {
    name: "Running the day",
    rows: [
      { name: "Logins for helpers", values: ["One", "Three", "No limit"] },
      { name: "Stock count", values: [false, true, true] },
      { name: "Takings by market", values: [false, true, true] },
      { name: "Phone support", values: ["Weekdays", "Every day", "Every day"] },
    ],
  },
];

const questions = [
  {
    q: "What if it rains and I take nothing?",
    a: "On Pitch you pay nothing. On Stall and Shop you can pause the monthly fee for up to three months a year.",
  },
  {
    q: "Can I change plan halfway through a month?",
    a: "Yes. The new rate starts with your next payment and we split the monthly fee by the day.",
  },
  {
    q: "Are some cards dearer than others?",
    a: "No. Every card and phone costs you the same percentage, wherever the customer is from.",
  },
  {
    q: "What happens to the reader if I leave?",
    a: "Bought ones are yours. Post a borrowed one back in the box it came in, we pay the postage.",
  },
];

export default function PricingForestPage() {
  return (
    <main className={`${s.root} ${display.variable} ${body.variable}`} id="top">
      <header className={s.nav}>
        <a href="#top" className={s.brand}>
          <svg viewBox="0 0 28 24" aria-hidden="true">
            <ellipse cx="14" cy="17" rx="12" ry="5" />
            <ellipse cx="14" cy="11.6" rx="12" ry="5" />
            <ellipse cx="14" cy="6.2" rx="12" ry="5" />
          </svg>
          Pennyfold
        </a>
        <nav aria-label="Main" className={s.links}>
          <a href="#plans">Plans</a>
          <a href="#compare">Compare</a>
          <a href="#questions">Questions</a>
        </nav>
        <a href="#start" className={s.navCta}>
          Get a reader
        </a>
      </header>

      <div className={s.head}>
        <h1 className={s.word}>Small change</h1>
        <p className={s.lede}>What it costs to take cards at a market stall or a small shop.</p>
      </div>

      <Till plans={plans} groups={groups}>
        <section className={s.questions} id="questions" aria-labelledby="questions-title">
          <h2 id="questions-title" className={s.title}>
            Asked over the counter
          </h2>
          <dl>
            {questions.map(({ q, a }) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </Till>

      <footer className={s.footer}>
        <p>Pennyfold, Leeds Kirkgate</p>
        <p>Prices include VAT</p>
        <a href="#top">Back to the top</a>
      </footer>
    </main>
  );
}
