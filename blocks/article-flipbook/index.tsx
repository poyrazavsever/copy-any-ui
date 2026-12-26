import { Bricolage_Grotesque, Piazzolla } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";
import s from "./article-flipbook.module.css";
import { Book, Paces } from "./book";
import { diver, drawing, middle, PAGES } from "./dive";
import { Dots, Edge, Now, Windows } from "./figures";
import { FlipProvider } from "./flip-context";
import { Letter, type Part, Reader } from "./reader";
import { Drawing, Still } from "./still";

const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"] });
const body = Piazzolla({ subsets: ["latin"], style: ["normal", "italic"] });

const theme = {
  "--sec-bg": "#e4e1ee",
  "--sec-fg": "#131a42",
  "--sec-muted": "#4d5278",
  "--sec-accent": "#ff5a1c",
  "--sec-accent-fg": "#131a42",
  "--sec-accent-deep": "#e2470c",
  "--sec-paper": "#fdfcff",
  "--sec-edge": "#d5d1e6",
  "--sec-suit": "#b7abf7",
  "--sec-line": "#bfbad3",
  "--font-display": display.style.fontFamily,
  "--font-body": body.style.fontFamily,
} as CSSProperties;

const parts: Part[] = [
  { id: "story", title: "A story that will not go away" },
  { id: "dots", title: "One dot, two places" },
  { id: "stop", title: "Why a page has to stop" },
  { id: "spacing", title: "Close together is slow" },
  { id: "ruin", title: "Slow down until it breaks" },
];

function Mark({ n }: { n: number }) {
  return (
    <a className={s.mark} id={`mark-${n}`} href={`#note-${n}`} aria-label={`Note ${n}`}>
      {n}
    </a>
  );
}

function Note({ n, children }: { n: number; children: ReactNode }) {
  return (
    <aside className={s.note} id={`note-${n}`} aria-label={`Note ${n}`}>
      <b aria-hidden="true">{n}</b>
      <p>{children}</p>
    </aside>
  );
}

const places = Array.from({ length: PAGES }, (_, i) => middle(i));
const ghosts = [2, 8, 13, 26, 31, 38];

export default function ArticleFlipbookPage() {
  return (
    <FlipProvider>
      <article className={s.root} style={theme} id="top">
        <Reader
          name="Second Look"
          parts={parts}
          head={
            <div className={s.hero}>
              <h1>Nothing here moves</h1>
              <div className={s.lead}>
                <p>
                  Forty-eight drawings of a diver lie in this book, and every one of them stands
                  still. The dive is something you add yourself.
                </p>
                <p className={s.by}>
                  Words and drawings by Ines Halloran
                  <br />
                  <time dateTime="2026-11-06">6 November 2026</time>, 5 minutes
                </p>
              </div>
              <Book>
                <Still />
              </Book>
              <Paces />
            </div>
          }
        >
          <section aria-labelledby="story">
            <h2 id="story">A story that will not go away</h2>
            <p>
              Take a small stack of drawings, hold it at the spine and let the pages slip off your
              thumb. After five or six of them the paper disappears and a person jumps into a pool.
              A printer in Birmingham, John Barnes Linnett, patented the trick in 1868 and called it
              the Kineograph. It has not needed an improvement since.
            </p>
            <p>
              Ask how it works and you will probably be told about persistence of vision. The eye,
              the story goes, keeps each picture for a fraction of a second, so that one drawing
              melts into the next and the gaps fill themselves in. It is in schoolbooks and in a
              great many film histories.
              <Mark n={1} />
            </p>
            <Note n={1}>
              Light does leave a trace in the eye. That is why a lamp that flickers fast enough
              seems to burn steadily. It explains why you miss the dark between two pictures. It
              does not explain why you see movement.
            </Note>
            <p>
              It is also wrong, and you can see that without a laboratory. If the eye simply kept
              every picture, the pictures would pile up. The diver would stand on the board, hang in
              the air and enter the water all at once, one on top of the other. You would see a
              smudge. What you see is one diver, in one place, going somewhere.
            </p>
          </section>

          <section aria-labelledby="dots">
            <h2 id="dots">One dot, two places</h2>
            <p>
              The better answer begins with something even plainer than a flip book. In 1912 the
              psychologist Max Wertheimer published a study in which people looked at two lines,
              shown one after the other in two places. Nothing travelled between them. What he
              changed was the time.
            </p>
            <p>
              With a fifth of a second from one to the other, people saw a line and then another
              line. With three hundredths of a second they saw both together. In between, at around
              six hundredths, they saw a single line move across.
              <Mark n={2} />
            </p>
            <Note n={2}>
              In 1983 doctors in Munich described a woman who had lost the sight of movement after
              damage to her brain. Tea poured into a cup looked frozen to her, like a glacier.
              Shapes and colours were still there.
            </Note>
            <Dots>
              <figcaption>
                Run your thumb along the page edges. The dots only ever switch on and off.
              </figcaption>
            </Dots>
            <p>
              This is called apparent motion, and it is not a weakness of the eye. Your brain has
              cells that answer to movement, and they are content with two glimpses that fit
              together: here, then there, after a short wait. They ask nothing about the way in
              between. You have never missed it, because you were never shown it.
            </p>
          </section>

          <section aria-labelledby="stop">
            <h2 id="stop">Why a page has to stop</h2>
            <p>
              There is one condition. Each picture has to stand still for a moment. Pull a strip of
              drawings past your eye in one smooth pull and you get stripes. The first toys with
              moving pictures solved this with slits. The phenakistiscope, sold from 1833, and the
              zoetrope after it let you look through a narrow opening for an instant, so that each
              drawing seemed to hold still.
            </p>
            <p>
              A film projector does it with a claw that pulls the film down, stops it and pulls
              again, twenty-four times a second, while a shutter covers the light.
              <Mark n={3} /> A flip book does it with your thumb. The page is bent and held, then it
              snaps free, and in the short time before the next one falls the drawing lies flat and
              waits for you.
            </p>
            <Note n={3}>
              The shutter also covers the light once or twice while a picture stands still.
              Twenty-four flashes a second would flicker badly. Forty-eight or seventy-two are far
              easier on the eye.
            </Note>
            <Windows>
              <figcaption>
                The same drawings at the same pace. On the left they never stop, so the picture is
                mixed as your eye would mix it.
              </figcaption>
            </Windows>
          </section>

          <blockquote className={s.pull}>
            <p>You do the moving. The paper only keeps changing its mind.</p>
          </blockquote>

          <section aria-labelledby="spacing">
            <h2 id="spacing">Close together is slow</h2>
            <p>
              If the brain only compares one picture with the next, then no drawing carries speed.
              Distance does. Put two drawings of the diver close together and she drifts. Put them
              far apart and she falls. Animators call this spacing, and much of their craft hides in
              it.
            </p>
            <p>
              In this book the middle of her body follows the curve of a thrown stone. At the top of
              the jump the drawings lie close together, which is why she seems to hang there. Just
              before the water the gaps are more than twice as wide. Nobody drew speed lines.
            </p>
            <figure className={`${s.figure} ${s.wide}`}>
              <svg className={s.map} viewBox="0 20 1000 760" role="img" aria-labelledby="map-name">
                <title id="map-name">
                  All 48 places of the diver as dots, close together at the top of the jump and wide
                  apart above the water
                </title>
                <Drawing shapes={drawing(0).slice(0, 3)} />
                <g className={s.ghosts}>
                  {ghosts.map((page) => (
                    <path
                      key={page}
                      d={diver(page)
                        .filter((p) => p.tone === "ink")
                        .map((p) => p.d)
                        .join("")}
                    />
                  ))}
                </g>
                <Now path={s.places} />
                <g className={s.places}>
                  {places.map(([x, y], i) => (
                    <circle
                      key={`${x}-${y}`}
                      cx={x.toFixed(1)}
                      cy={y.toFixed(1)}
                      r="6"
                      data-n={i}
                    />
                  ))}
                </g>
              </svg>
              <Edge label="Turn the pages to move the diver along the dots" />
              <figcaption>
                One dot for every page, at the middle of the body. The empty space is the speed.
              </figcaption>
            </figure>
          </section>

          <section aria-labelledby="ruin">
            <h2 id="ruin">Slow down until it breaks</h2>
            <p>
              The best way to believe any of this is to ruin it. Go{" "}
              <a href="#top">back to the book</a> and run the pages at four a second. You will see a
              person in a pose, then the same person in another pose, and you will have time to
              notice the hand behind them: a leg a little thicker, a wave that jumps. Then try
              twelve. The drawings are the same. You have stopped looking at them.
            </p>
            <p>
              Twelve drawings a second is what a lot of hand-drawn animation has lived on, each one
              held for two pictures of film. It is not a law. A slow cloud survives on fewer, a
              quick hand needs more, and there is no exact number at which a picture starts to move.
            </p>
            <p>
              What there is, is a moment when you stop counting pages. It happens in you, a little
              earlier or later than in the person beside you. The book lies there with its
              forty-eight drawings, and nothing in it has ever moved.
            </p>
          </section>
        </Reader>

        <section className={s.more} id="more" aria-labelledby="more-title">
          <h2 id="more-title">Look again</h2>
          <ul>
            <li>
              <a href="#more">
                <svg viewBox="0 0 320 200" aria-hidden="true">
                  <circle className={s.lineInk} cx="160" cy="112" r="66" />
                  <path
                    className={s.lineInk}
                    d="M160 112V46M160 112l62.8-20.4M160 112l38.8 53.400M160 112l-38.8 53.400M160 112l-62.8-20.4"
                  />
                  <circle className={s.hot} cx="160" cy="112" r="16" />
                  <path className={s.lineHot} d="M96 40A96 96 0 0 0 66 96M50 78l15 20 19-15" />
                </svg>
                <h3>Why wheels turn backwards on film</h3>
              </a>
            </li>
            <li>
              <a href="#more">
                <svg viewBox="0 0 320 200" aria-hidden="true">
                  <circle className={s.hot} cx="112" cy="100" r="58" />
                  <circle className={s.suit} cx="212" cy="100" r="58" />
                  <circle className={s.ink} cx="112" cy="100" r="5" />
                  <circle className={s.ink} cx="212" cy="100" r="5" />
                </svg>
                <h3>The colour that stays when you look away</h3>
              </a>
            </li>
            <li>
              <a href="#more">
                <svg viewBox="0 0 320 200" aria-hidden="true">
                  <circle className={s.paper} cx="236" cy="58" r="30" />
                  <path className={s.suit} d="M0 146Q90 84 176 132T320 116V200H0Z" />
                  <path className={s.ink} d="M0 166H320V200H0Z" />
                  <path
                    className={s.hot}
                    d="M62 158V140q0-7 7-8l14-2 14-16q4-4 10-4h30q6 0 10 5l12 15 15 3q8 2 8 9v16Z"
                  />
                  <path
                    className={s.ink}
                    d="M80 158a13 13 0 1 0 26 0a13 13 0 1 0-26 0M140 158a13 13 0 1 0 26 0a13 13 0 1 0-26 0"
                  />
                </svg>
                <h3>The moon that follows the car</h3>
              </a>
            </li>
          </ul>
        </section>

        <section className={s.letter} aria-labelledby="letter-title">
          <h2 id="letter-title">One long read on the first Thursday of the month</h2>
          <Letter />
        </section>
      </article>
    </FlipProvider>
  );
}
