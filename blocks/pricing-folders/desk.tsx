"use client";

import { type ReactNode, useState } from "react";
import { Compare } from "./compare";
import { Drawer } from "./drawer";
import type { Plan } from "./plans";
import s from "./pricing-folders.module.css";
import { Start } from "./start";

export function Desk({ children }: { children: ReactNode }) {
  const [yearly, setYearly] = useState(false);
  const [plan, setPlan] = useState<Plan["id"]>("steady");

  return (
    <>
      <Drawer yearly={yearly} onYearly={setYearly} onChoose={setPlan} />
      <main className={s.page}>
        <Compare yearly={yearly} plan={plan} onChoose={setPlan} />
        {children}
      </main>
      <Start yearly={yearly} plan={plan} onChoose={setPlan} />
    </>
  );
}
