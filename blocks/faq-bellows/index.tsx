import { Sofia_Sans, Sofia_Sans_Condensed } from "next/font/google";
import type { CSSProperties } from "react";
import { Bellows, type Question } from "./bellows";
import s from "./faq-bellows.module.css";

const sofia = Sofia_Sans({ subsets: ["latin"] });
const condensed = Sofia_Sans_Condensed({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#b9ecd3",
  "--sec-fg": "#0b3d2e",
  "--sec-muted": "#1f5745",
  "--sec-accent": "#cf1730",
  "--sec-accent-fg": "#fff8ea",
  "--sec-light": "#f2465a",
  "--sec-shade": "#a30d22",
  "--sec-deep": "#4d0410",
  "--sec-cream": "#fff1d6",
  "--sec-cream-shade": "#cfae7c",
  "--sec-board": "#0b3d2e",
  "--sec-board-light": "#1c6a51",
  "--sec-board-deep": "#06261c",
  "--sec-cast": "#6fb596",
  "--font-display": condensed.style.fontFamily,
  "--font-body": sofia.style.fontFamily,
} as CSSProperties;

const questions: Question[] = [
  {
    id: "cost",
    ask: "What does renting cost?",
    answer:
      "£18 a month for a 48 bass, £26 for a 72 bass and £34 for a 120 bass. You pay the first month when you collect it.",
  },
  {
    id: "size",
    ask: "Which size should I start on?",
    answer:
      "Most adults begin on a 72 bass: enough notes for nearly everything, and light enough to carry home. Children are happier with a 48 bass.",
  },
  {
    id: "keys",
    ask: "Piano keys or buttons?",
    answer:
      "Both play the same music. Keys feel familiar if you know the piano, buttons put more notes within reach of one hand. Try each for ten minutes.",
  },
  {
    id: "buy",
    ask: "Can I buy the one I rent?",
    answer:
      "Yes. Up to twelve months of rent come off the price. A year on a 72 bass is £312 you have already paid.",
  },
  {
    id: "repair",
    ask: "What if something breaks?",
    answer:
      "Bring it in. Reeds, straps and sticking keys are repaired for nothing while you rent. If you drop it, you pay £40 at most.",
  },
  {
    id: "lessons",
    ask: "Do you teach as well?",
    answer:
      "On Mondays and Thursdays, in groups of six. Eight evenings are £96, and there is a shop accordion for you if you have none yet.",
  },
  {
    id: "care",
    ask: "How do I look after it?",
    answer:
      "Keep it in its case, out of the sun and away from radiators. The reeds are often set in wax, and wax goes soft in a hot car.",
  },
  {
    id: "loud",
    ask: "Will the neighbours mind?",
    answer:
      "Perhaps a little. There is no volume knob, but the slower you move the bellows, the softer it plays. We would stop at ten.",
  },
];

export default function FaqBellowsSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="bellows-title">
      <Bellows questions={questions} />
    </section>
  );
}
