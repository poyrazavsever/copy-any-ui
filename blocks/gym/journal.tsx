"use client";

import { X } from "lucide-react";
import { useRef, useState } from "react";
import { ARTICLES } from "./data";
import s from "./gym.module.css";

export function Journal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0);
  const a = ARTICLES[at];
  return (
    <>
      <ul className={s.posts}>
        {ARTICLES.map((p, i) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => {
                setAt(i);
                dialog.current?.showModal();
              }}
            >
              <span className={s.postPhoto}>
                {/* biome-ignore lint/performance/noImgElement: local webp sized for this card */}
                <img
                  src={`/blocks/gym/${p.photo}.webp`}
                  alt={p.alt}
                  width={800}
                  height={690}
                  loading="lazy"
                />
              </span>
              <span className={s.postKind}>{p.kind}</span>
              <span className={s.postTitle}>{p.title}</span>
            </button>
          </li>
        ))}
      </ul>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the close button cover the keyboard */}
      <dialog
        ref={dialog}
        className={s.reader}
        aria-labelledby="gym-reader-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div>
          <button
            type="button"
            className={s.readerClose}
            aria-label="Close article"
            onClick={() => dialog.current?.close()}
          >
            <X size={22} aria-hidden />
          </button>
          <h3 id="gym-reader-title">{a.title}</h3>
          {a.body.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      </dialog>
    </>
  );
}
