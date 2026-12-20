"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Murmur: an FAQ section told as a chat. Questions are small dark grey bubbles in one column;
 * tap one and a reply comes from the other side, in a deep orange bubble with a small avatar,
 * after a beat of typing dots. Only one reply is open at a time.
 */

const CSS = `
.murmur-pop { animation: murmur-pop 520ms cubic-bezier(0.34, 1.45, 0.64, 1) both; animation-delay: calc(var(--drape-index, 0) * 70ms + 120ms); transform-origin: 0% 100%; }
@keyframes murmur-pop { from { opacity: 0; transform: translateY(8px) scale(0.92); } }
.murmur-q { transition: background-color 160ms ease, transform 160ms ease; }
.murmur-q:hover { transform: translateX(2px); }
.murmur-q:active { transform: scale(0.96); }
.murmur-slot { display: grid; grid-template-rows: 1fr; }
.murmur-slot > * { min-height: 0; }
.murmur-open { animation: murmur-open 320ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes murmur-open { from { grid-template-rows: 0fr; opacity: 0; } }
.murmur-fold { animation: murmur-fold 260ms cubic-bezier(0.5, 0, 0.75, 0) forwards; }
@keyframes murmur-fold { to { grid-template-rows: 0fr; opacity: 0; } }
.murmur-bubble { animation: murmur-bubble 420ms cubic-bezier(0.34, 1.45, 0.64, 1) both; transform-origin: 100% 100%; }
@keyframes murmur-bubble { from { opacity: 0; transform: scale(0.8); } }
.murmur-dot { animation: murmur-dot 1100ms ease-in-out infinite; }
.murmur-dot:nth-child(2) { animation-delay: 150ms; }
.murmur-dot:nth-child(3) { animation-delay: 300ms; }
@keyframes murmur-dot { 0%, 60%, 100% { transform: translateY(0); opacity: 0.55; } 30% { transform: translateY(-3px); opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .murmur-pop, .murmur-open, .murmur-fold, .murmur-bubble, .murmur-dot { animation: none; }
  .murmur-q { transition: none; }
}
`;

const FAQ = [
  {
    q: "What is Seam?",
    a: "Sixty React components you copy into your project instead of installing. The code is yours from the first line.",
  },
  {
    q: "Is it free?",
    a: "Yes, every component is MIT licensed. Seam Pro adds page templates and a Figma kit for $89, paid once.",
  },
  {
    q: "How do I add a component?",
    a: "Run npx seam add dialog. The file lands in components/ui, typed and ready to edit.",
  },
  {
    q: "Can I use it in client work?",
    a: "As much as you like: client sites, paid templates, internal tools. No credit needed, though we're glad when you do.",
  },
  {
    q: "Does it work with my framework?",
    a: "Anything that renders React 18 or 19: Next, Remix, Vite, Astro islands. Styling is plain Tailwind.",
  },
  {
    q: "Can I change the components?",
    a: "Please do. There's no package to fight; open the file and edit it like the rest of your code.",
  },
];

const ORANGE = "bg-[#C9461A] text-white";
const GREY =
  "bg-[#E2E0DB] text-[#18181A] hover:bg-[#D8D6D0] dark:bg-[#2A2A2E] dark:text-[#F2F2F0] dark:hover:bg-[#333338]";

function Avatar() {
  return (
    <span
      aria-hidden
      className="grid size-6 shrink-0 place-items-center rounded-full bg-[#FF7A45] text-[#2A0E02]"
    >
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
        <path
          d="M2.5 9.5 5 6.5l2.5 3 2.5-3 2.5 3"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

type Phase = "dots" | "typing" | "done";

function Answer({ text, phase, chars }: { text: string; phase: Phase; chars: number }) {
  return (
    <div className="flex items-end justify-end gap-2 pt-1.5 pb-1">
      {phase === "dots" ? (
        <div
          className={cn(
            "murmur-bubble flex h-9 items-center gap-1 rounded-[var(--radius-md)] rounded-br-[6px] px-4",
            ORANGE,
          )}
        >
          <span className="murmur-dot size-1.5 rounded-full bg-white" />
          <span className="murmur-dot size-1.5 rounded-full bg-white" />
          <span className="murmur-dot size-1.5 rounded-full bg-white" />
          <span className="sr-only">Seam is typing</span>
        </div>
      ) : (
        <div
          className={cn(
            "max-w-[85%] rounded-[var(--radius-md)] rounded-br-[6px] px-3.5 py-2 text-left text-[13px] leading-snug @xl:max-w-[78%]",
            ORANGE,
            phase === "typing" && "murmur-bubble",
          )}
        >
          <span className="sr-only">{text}</span>
          <span aria-hidden>
            {text.slice(0, chars)}
            <span className="opacity-0">{text.slice(chars)}</span>
          </span>
        </div>
      )}
      <Avatar />
    </div>
  );
}

export function MurmurShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [open, setOpen] = useState<number | null>(2);
  const [closing, setClosing] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("done");
  const [chars, setChars] = useState(999);
  const scroller = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  const ask = (i: number) => {
    if (open !== null) {
      setClosing(open);
      setTimeout(() => setClosing((c) => (c === open ? null : c)), 280);
    }
    if (open === i) {
      setOpen(null);
      return;
    }
    setOpen(i);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(still ? "done" : "dots");
    setChars(still ? 999 : 0);
  };

  useEffect(() => {
    if (open === null) return;
    if (phase === "dots") {
      const t = setTimeout(() => setPhase("typing"), 800);
      return () => clearTimeout(t);
    }
    if (phase === "typing") {
      const len = FAQ[open].a.length;
      const t = setInterval(() => {
        setChars((c) => {
          if (c + 2 >= len) {
            setPhase("done");
            return 999;
          }
          return c + 2;
        });
      }, 22);
      return () => clearInterval(t);
    }
  }, [open, phase]);

  // Keep the opening reply in view inside the chat column (never scrolls the page itself).
  useEffect(() => {
    if (open === null || phase !== "dots") return;
    const t = setTimeout(() => {
      const box = scroller.current;
      const el = answerRef.current;
      if (!box || !el) return;
      const overflow = el.offsetTop + el.offsetHeight + 72 - (box.scrollTop + box.clientHeight);
      if (overflow > 0) box.scrollTo({ top: box.scrollTop + overflow, behavior: "smooth" });
    }, 340);
    return () => clearTimeout(t);
  }, [open, phase]);

  return (
    <div className="relative h-[38rem] overflow-hidden bg-background p-3 text-foreground @xl:p-5 @3xl:px-10 @3xl:py-6">
      <style href="murmur-css" precedence="medium">
        {CSS}
      </style>

      <section className="flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border bg-card">
        <header className="shrink-0 px-5 pt-6 pb-2 text-center @xl:pt-8">
          <p className="murmur-pop font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
            FAQ · {FAQ.length} questions
          </p>
          <h2
            className="murmur-pop mt-2 font-heading text-[1.85rem] leading-[1.05] font-semibold tracking-[-0.03em] @xl:text-[2.4rem]"
            style={at(1)}
          >
            Ask us anything.
          </h2>
        </header>

        <div ref={scroller} className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[30rem] flex-col px-4 py-4 @xl:px-6">
            {FAQ.map((item, i) => {
              const isOpen = open === i;
              const isClosing = closing === i && !isOpen;
              return (
                <div key={item.q} className="flex flex-col">
                  <div className="murmur-pop flex justify-start py-1" style={at(i + 2)}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => ask(i)}
                      className={cn(
                        "murmur-q max-w-[85%] rounded-[var(--radius-md)] rounded-bl-[6px] px-3.5 py-2 text-left text-[13px] leading-snug font-medium",
                        GREY,
                        isOpen &&
                          "bg-[#D3D0CA] ring-1 ring-[#C9461A]/50 dark:bg-[#38383D] dark:ring-[#FF7A45]/40",
                      )}
                    >
                      {item.q}
                    </button>
                  </div>
                  {isOpen ? (
                    <div
                      ref={answerRef}
                      aria-live="polite"
                      className={cn("murmur-slot", phase !== "done" && "murmur-open")}
                    >
                      <div>
                        <Answer text={item.a} phase={phase} chars={chars} />
                        {phase === "done" ? (
                          <p className="pr-8 pb-1 text-right font-mono text-[11px] text-muted-foreground">
                            Seam · replied just now
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                  {isClosing ? (
                    <div aria-hidden className="murmur-slot murmur-fold">
                      <div>
                        <Answer text={item.a} phase="done" chars={999} />
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="mx-auto flex w-full max-w-[30rem] shrink-0 items-center gap-2 px-4 pt-1 pb-4 @xl:px-6 @xl:pb-6"
        >
          <input
            type="text"
            placeholder="Ask something else…"
            aria-label="Your question"
            className="h-9 min-w-0 flex-1 rounded-[var(--radius-md)] border bg-background px-3.5 text-[13px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-[#C9461A]/40"
          />
          <ActionButton
            size="sm"
            done="Sent"
            toast="Got it. A person on the Seam team replies within a day."
            className="h-9 shrink-0 rounded-[var(--radius-md)] px-3.5 text-[13px]"
          >
            Send <ArrowUp className="size-3.5" />
          </ActionButton>
        </form>
      </section>
    </div>
  );
}
