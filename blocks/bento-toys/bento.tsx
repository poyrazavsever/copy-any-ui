"use client";

import { ArrowRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import s from "./bento-toys.module.css";
import { Camera } from "./camera";
import { Keyboard } from "./keyboard";
import { Pocket } from "./pocket";
import { Robot } from "./robot";
import { Speaker } from "./speaker";

type CardProps = {
  area: string;
  title: [string, string];
  text: string;
  link: string;
  children: ReactNode;
};

function Card({ area, title, text, link, children }: CardProps) {
  return (
    <article className={s.card} data-area={area}>
      <div className={s.words}>
        <h2>
          {title[0]}
          <br />
          {title[1]}
        </h2>
        <p>{text}</p>
        <a href={`#${area}`}>
          <span>{link}</span>
          <ArrowRight aria-hidden="true" />
        </a>
      </div>
      {children}
    </article>
  );
}

export function Bento() {
  const [word, setWord] = useState({ text: "", n: 0 });
  return (
    <>
      <header className={s.head}>
        <h1>Dobb makes five things.</h1>
        <p>Go on, touch them. They all work.</p>
      </header>
      <div className={s.grid}>
        <Card
          area="clack"
          title={["Loud keys.", "Good words."]}
          text="Clack has sixty switches you can hear next door."
          link="See Clack"
        >
          <Keyboard onWord={(text) => setWord((w) => ({ text, n: w.n + 1 }))} />
        </Card>
        <Card
          area="pip"
          title={["Says hello.", "Means it."]}
          text="Pip sits on your desk and listens to the keyboard."
          link="See Pip"
        >
          <Robot word={word} />
        </Card>
        <Card
          area="nib"
          title={["One game.", "No updates."]}
          text="Nib plays snake. That is the whole list."
          link="See Nib"
        >
          <Pocket />
        </Card>
        <Card
          area="thud"
          title={["Small box.", "Big drum."]}
          text="Thud fits on a shelf and shakes it."
          link="See Thud"
        >
          <Speaker />
        </Card>
        <Card
          area="blink"
          title={["Look once.", "Keep it."]}
          text="Blink prints the picture before you can delete it."
          link="See Blink"
        >
          <Camera />
        </Card>
      </div>
    </>
  );
}
