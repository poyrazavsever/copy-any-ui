"use client";

import { ArrowUp } from "lucide-react";
import { EXAMPLES } from "./data";
import s from "./saas-forms.module.css";
import { useForm } from "./store";

export function Examples() {
  const { load, stage } = useForm();

  const open = (slug: string) => {
    load(slug);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    stage.current?.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    stage.current?.focus({ preventScroll: true });
  };

  return (
    <section className={s.examples} id="examples" aria-labelledby="examples-title">
      <h2 id="examples-title">Start from somebody else’s questions</h2>
      <ul>
        {EXAMPLES.map((e) => (
          <li key={e.slug}>
            <button
              type="button"
              aria-label={`Load “${e.name}” into the editor`}
              onClick={() => open(e.slug)}
            >
              <span className={s.exampleName}>
                {e.name}
                <small>{e.trade}</small>
              </span>
              <span className={s.exampleAsks}>
                {e.questions.map((q) => (
                  <span key={q.id}>{q.title}</span>
                ))}
              </span>
              <span className={s.exampleGo}>
                Load it
                <ArrowUp size={20} aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
