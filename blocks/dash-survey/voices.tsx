import { Search } from "lucide-react";
import { useState } from "react";
import s from "./dash-survey.module.css";
import { type Guest, questions } from "./data";

const FEW = 6;
const answer = (id: string, i: number) => questions.find((q) => q.id === id)?.reads[i] ?? "";

/** The found letters are marked inside the sentence. */
const Marked = ({ text, find }: { text: string; find: string }) => {
  const at = find ? text.toLowerCase().indexOf(find.toLowerCase()) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + find.length)}</mark>
      {text.slice(at + find.length)}
    </>
  );
};

/** What the guests wrote, with a search. */
export function Voices({ guests }: { guests: Guest[] }) {
  const [find, setFind] = useState("");
  const [all, setAll] = useState(false);
  const word = find.trim();
  const said = guests.filter((g) => g.text?.toLowerCase().includes(word.toLowerCase()));
  const shown = all ? said : said.slice(0, FEW);

  return (
    <div className={s.voices}>
      <label className={s.search}>
        <Search size={20} aria-hidden="true" />
        <span className={s.hidden}>Search the written answers</span>
        <input
          type="search"
          value={find}
          placeholder="Search, for example table"
          onChange={(e) => setFind(e.target.value)}
        />
        <output>{said.length}</output>
      </label>
      <ul>
        {shown.map((g) => (
          <li key={g.id}>
            <p>
              <Marked text={g.text ?? ""} find={word} />
            </p>
            <p>
              {g.weekend ? "Weekend" : "Weekday"}, {answer("company", g.company)},{" "}
              {answer("back", g.back)}
            </p>
          </li>
        ))}
      </ul>
      {said.length === 0 && (
        <p className={s.nobody}>
          {word ? `Nobody here wrote "${word}".` : "Nobody in this group wrote anything."}
        </p>
      )}
      {said.length > FEW && (
        <button type="button" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Read all ${said.length}`}
        </button>
      )}
    </div>
  );
}
