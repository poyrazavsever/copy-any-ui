"use client";

import { Editor } from "./editor";
import { LiveForm } from "./live-form";
import s from "./saas-forms.module.css";
import { useForm } from "./store";

export function Hero() {
  const { stage, loaded } = useForm();
  return (
    <div className={s.hero}>
      <h1>
        <span>Ask one thing</span> <span>at a time.</span>
      </h1>
      <div className={s.stage} ref={stage} tabIndex={-1}>
        <div className={s.left}>
          <p>Askrow makes forms for small businesses. Drag a question, rename it or add one.</p>
          <Editor />
        </div>
        <div className={s.right}>
          <p>This is the finished form. It follows every change, and you can fill it in.</p>
          <LiveForm key={loaded} />
        </div>
      </div>
    </div>
  );
}
