import { Check, Minus } from "lucide-react";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { Letters, type Question } from "./letters";
import { Pricing } from "./plans";
import s from "./pricing-oxblood.module.css";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-ox-serif",
});
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-ox-sans" });

const groups: { name: string; rows: [string, string | boolean, string | boolean][] }[] = [
  {
    name: "At the library",
    rows: [
      ["Visits", "Two a month", "No limit"],
      ["Opening hours", "Weekdays", "Weekdays and Saturday"],
      ["Drawing evenings", "$8 a seat", "Included"],
      ["Bring a friend", false, "One each visit"],
    ],
  },
  {
    name: "At home",
    rows: [
      ["Books on loan", false, "Eight at a time"],
      ["Loan period", false, "Four weeks"],
      ["Books by post", false, "$6 a parcel"],
    ],
  },
  {
    name: "On your screen",
    rows: [
      ["Search the catalogue", true, true],
      ["Plates to download", "Six a month", "No limit"],
      ["Resolution", "1,200 px", "600 dpi, for print"],
      ["Save your own folders", false, true],
    ],
  },
];

const questions: Question[] = [
  {
    q: "May I use the plates in paid work?",
    a: [
      "Yes, if the plate is out of copyright, which is true for most of what we scan.",
      "Each one carries a green or a red mark in the catalogue. Green means use it, print it, sell it.",
      "Red means look and learn, but ask the estate first. We keep the addresses.",
    ],
  },
  {
    q: "What if I spill ink on a book?",
    a: [
      "Tell us the same day. We have a paper restorer in on Thursdays who has seen worse.",
      "Small marks cost nothing. We rather like a book that has been worked with.",
      "If it cannot be saved you pay for a second-hand copy, never for a new one.",
    ],
  },
  {
    q: "Can I pay for a year and stop halfway?",
    a: [
      "You can. Write to the desk and your membership ends that month.",
      "We count the months you used at $20 and send back whatever is left of your $180.",
      "After nine months nothing is left, so by then you may as well stay for the year.",
    ],
  },
  {
    q: "Do you take students?",
    a: [
      "Gladly. Students read for free like everyone else, with four visits a month in place of two.",
      "Bring something with your name and your school on it the first time you come.",
      "Membership costs the same for students. The books come home with you either way.",
    ],
  },
];

function Value({ value }: { value: string | boolean }) {
  if (typeof value === "string") return value;
  return value ? (
    <>
      <Check aria-hidden="true" />
      <span className={s.srOnly}>Yes</span>
    </>
  ) : (
    <>
      <Minus aria-hidden="true" className={s.none} />
      <span className={s.srOnly}>No</span>
    </>
  );
}

export default function PricingOxbloodPage() {
  return (
    <div className={`${s.root} ${serif.variable} ${sans.variable}`}>
      <div className={s.page}>
        <header className={s.nav}>
          <a href="#top" className={s.brand}>
            <svg viewBox="0 0 30 24" aria-hidden="true">
              <path d="M2 21V7.5C2 4 4.6 2 7.6 2S13 4 13 7.5V21l-5.5-4.200z" />
              <path d="M17 21V7.5C17 4 19.6 2 22.6 2S28 4 28 7.5V21l-5.5-4.200z" />
            </svg>
            Pressm<em>a</em>rk
          </a>
          <nav aria-label="Page">
            <a href="#plans">Plans</a>
            <a href="#compare">Compare</a>
            <a href="#questions">Questions</a>
          </nav>
          <a href="#join" className={s.small}>
            Get a ticket
          </a>
        </header>

        <main id="top">
          <h1 className={s.title}>
            A l<em>i</em>brary <em>y</em>ou can d<em>r</em>aw f<em>r</em>om
          </h1>
          <Pricing>
            <section className={s.compare} id="compare" aria-labelledby="compare-title">
              <h2 id="compare-title" className={s.heading}>
                What each ti<em>c</em>ket o<em>p</em>ens
              </h2>
              <table className={s.table}>
                <thead>
                  <tr>
                    <td />
                    <th scope="col">Reader</th>
                    <th scope="col">Member</th>
                  </tr>
                </thead>
                {groups.map((group) => (
                  <tbody key={group.name}>
                    <tr className={s.group}>
                      <th scope="rowgroup">{group.name}</th>
                      <td />
                      <td />
                    </tr>
                    {group.rows.map(([label, reader, member]) => (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        <td>
                          <Value value={reader} />
                        </td>
                        <td>
                          <Value value={member} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </section>

            <section className={s.questions} id="questions" aria-labelledby="questions-title">
              <h2 id="questions-title" className={s.heading}>
                Lette<em>r</em>s to the des<em>k</em>
              </h2>
              <Letters questions={questions} />
            </section>
          </Pricing>
        </main>

        <footer className={s.footer}>
          <p>Pressmark, 14 Tanner’s Row</p>
          <p>Monday to Saturday, ten to seven</p>
        </footer>
      </div>
    </div>
  );
}
