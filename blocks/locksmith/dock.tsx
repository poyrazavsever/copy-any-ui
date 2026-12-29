"use client";

import { Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { useLockout } from "./lockout";
import s from "./locksmith.module.css";
import { PHONE, rangeText, TEL } from "./rules";

/** On phones the number stays under the thumb once the first call button has scrolled away. */
export function Dock() {
  const { answers } = useLockout();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const first = document.getElementById("call");
    if (!first) return;
    const watch = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting));
    watch.observe(first);
    return () => watch.disconnect();
  }, []);

  return (
    <a className={s.dock} href={TEL} data-shown={shown ? "" : undefined} inert={!shown}>
      <Phone aria-hidden="true" />
      <b>{PHONE}</b>
      <span>{rangeText(answers)}</span>
    </a>
  );
}
