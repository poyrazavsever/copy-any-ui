"use client";

import type { ReactNode } from "react";
import s from "./barber.module.css";
import { PICK } from "./booking";

/** Sends the visitor to the booking panel with this service already chosen. */
export function ChooseService({ service, children }: { service: string; children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/useValidAnchor: a real link to the section that also picks the service
    <a
      className={s.textLink}
      href="#services"
      onClick={() => dispatchEvent(new CustomEvent(PICK, { detail: service }))}
    >
      {children}
    </a>
  );
}
