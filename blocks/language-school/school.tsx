"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { byId, LANGUAGES, type Lang, type Language } from "./data";
import s from "./language-school.module.css";

type School = { lang: Language; setLang: (id: Lang) => void };
const Context = createContext<School | null>(null);

/** One chosen language for the whole page: the tiles, the timetable and the free class follow it. */
export function SchoolProvider({ children }: { children: ReactNode }) {
  const [id, setLang] = useState<Lang>("es");
  const value = useMemo(() => ({ lang: byId(id), setLang }), [id]);
  return <Context value={value}>{children}</Context>;
}

export function useSchool() {
  const school = useContext(Context);
  if (!school) throw new Error("useSchool needs a SchoolProvider");
  return school;
}

export function LanguageTabs({ label }: { label: string }) {
  const { lang, setLang } = useSchool();
  return (
    <fieldset className={s.tabs}>
      <legend className={s.hidden}>{label}</legend>
      {LANGUAGES.map((l) => (
        <button
          key={l.id}
          type="button"
          aria-pressed={l.id === lang.id}
          onClick={() => setLang(l.id)}
        >
          {l.name}
        </button>
      ))}
    </fieldset>
  );
}
