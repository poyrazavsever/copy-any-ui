"use client";

import { Search, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./dash-mail.module.css";
import { dayName, type Label, labels, type Mail, ME, mails, type Place } from "./data";
import { type Menu, Reader } from "./reader";
import { useFold } from "./use-fold";

type Folder = Place | "starred" | Label;
const folders: { id: Folder; name: string }[] = [
  { id: "inbox", name: "Inbox" },
  { id: "starred", name: "Starred" },
  { id: "later", name: "Later" },
  { id: "sent", name: "Sent" },
  { id: "archive", name: "Archive" },
];
const isLabel = (f: Folder): f is Label => (labels as readonly string[]).includes(f);
const inFolder = (m: Mail, f: Folder) => {
  if (isLabel(f)) return m.labels.includes(f);
  if (f === "starred") return m.star;
  // A conversation with an answer of ours is in Sent as well.
  if (f === "sent") return m.thread.some((t) => t.who === ME);
  return m.place === f;
};

const fits = (m: Mail, words: string) =>
  [m.name, m.address, m.subject, ...m.labels, ...m.thread.flatMap((t) => t.text)]
    .join(" ")
    .toLowerCase()
    .includes(words);

export function Mailbox() {
  const [all, setAll] = useState(mails);
  const [folder, setFolder] = useState<Folder>("inbox");
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<string | null>("rosalind");
  /** On a phone the list and the open mail are two views. */
  const [reading, setReading] = useState(false);
  const [menu, setMenu] = useState<Menu>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [undo, setUndo] = useState<{ text: string; mail?: Mail } | null>(null);

  const list = useRef<HTMLUListElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const search = useRef<HTMLInputElement>(null);

  const words = query.toLowerCase().trim();
  const shown = all.filter((m) => (words ? fits(m, words) : inFolder(m, folder)));
  const mail = all.find((m) => m.id === chosen);
  const unread = (f: Folder) => all.filter((m) => inFolder(m, f) && m.unread).length;
  useFold(list, `${folder} ${words}`, shown.map((m) => m.id).join());

  // The message of the undo bar stays for a while, longer than a glance.
  useEffect(() => {
    if (!undo) return;
    const wait = setTimeout(() => setUndo(null), 9000);
    return () => clearTimeout(wait);
  }, [undo]);

  const change = (id: string, with_: Partial<Mail>) =>
    setAll((now) => now.map((m) => (m.id === id ? { ...m, ...with_ } : m)));

  const open = (id: string, read = true) => {
    setChosen(id);
    setMenu(null);
    if (read) change(id, { unread: false });
  };
  const show = (f: Folder) => {
    setFolder(f);
    setQuery("");
    setMenu(null);
    setReading(false);
    const there = all.filter((m) => inFolder(m, f));
    setChosen(there.find((m) => m.id === chosen)?.id ?? null);
  };

  /** Puts the open mail somewhere else and opens its neighbour. */
  const put = (place: Place, until?: number) => {
    if (!mail) return;
    const at = shown.findIndex((m) => m.id === mail.id);
    const moved = { ...mail, place, until };
    const stays = words ? true : inFolder(moved, folder);
    change(mail.id, { place, until });
    setMenu(null);
    setUndo({
      mail,
      text:
        place === "archive"
          ? "Archived."
          : place === "later" && until
            ? `Away until ${dayName(until)}.`
            : "Back in the inbox.",
    });
    if (!stays) {
      const next = shown[at + 1] ?? shown[at - 1];
      // The neighbour opens, but it only counts as read once somebody has chosen it.
      setChosen(next?.id ?? null);
      setReading(false);
    }
  };
  const takeBack = () => {
    if (!undo?.mail) return;
    const { id, place, until } = undo.mail;
    change(id, { place, until });
    setChosen(id);
    setUndo(null);
  };
  const star = () => mail && change(mail.id, { star: !mail.star });
  const mark = () => mail && change(mail.id, { unread: !mail.unread });
  const label = (l: Label) =>
    mail &&
    change(mail.id, {
      labels: mail.labels.includes(l)
        ? mail.labels.filter((x) => x !== l)
        : labels.filter((x) => x === l || mail.labels.includes(x)),
    });
  const send = () => {
    if (!mail) return;
    const text = drafts[mail.id]?.trim();
    if (!text) return;
    change(mail.id, {
      unread: false,
      thread: [
        ...mail.thread,
        {
          id: `${mail.id}-${mail.thread.length}`,
          who: ME,
          when: "Just now",
          text: text.split(/\n{2,}/),
        },
      ],
    });
    setDrafts({ ...drafts, [mail.id]: "" });
    setUndo({ text: `Sent to ${mail.name}.` });
  };
  const step = (by: number) => {
    const at = shown.findIndex((m) => m.id === chosen);
    const next = shown[at < 0 ? 0 : Math.max(0, Math.min(shown.length - 1, at + by))];
    if (!next) return;
    open(next.id);
    list.current?.querySelector(`[data-row="${next.id}"]`)?.scrollIntoView({ block: "nearest" });
  };

  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    const typing = (e.target as HTMLElement).closest?.("input, textarea, select");
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    const act: Record<string, () => void> = {
      j: () => step(1),
      k: () => step(-1),
      s: star,
      u: mark,
      e: () => mail?.place === "inbox" && put("archive"),
      b: () => mail && mail.place !== "sent" && setMenu("later"),
      l: () => mail && setMenu("label"),
      r: () => field.current?.focus(),
      z: takeBack,
      "/": () => search.current?.focus(),
    };
    const run = act[e.key.toLowerCase()];
    if (!run) return;
    e.preventDefault();
    run();
  };
  useEffect(() => {
    const hear = (e: KeyboardEvent) => keys.current(e);
    addEventListener("keydown", hear);
    return () => removeEventListener("keydown", hear);
  }, []);

  const title = folders.find((f) => f.id === folder)?.name ?? folder;
  const waiting = unread("inbox");

  return (
    <div className={s.desk} data-reading={reading && !!mail}>
      <nav className={s.side} aria-label="Folders">
        <p className={s.brand}>Tallclay</p>
        <ul>
          {folders.map((f) => (
            <li key={f.id}>
              <button
                type="button"
                aria-current={!words && folder === f.id ? "page" : undefined}
                onClick={() => show(f.id)}
              >
                {f.name}
                {f.id === "inbox" && waiting > 0 && (
                  <b>
                    {waiting}
                    <span className={s.hidden}> unread</span>
                  </b>
                )}
                {f.id === "later" && <span>{all.filter((m) => m.place === "later").length}</span>}
              </button>
            </li>
          ))}
          {labels.map((l) => (
            <li key={l} className={s.tagRow}>
              <button
                type="button"
                aria-current={!words && folder === l ? "page" : undefined}
                onClick={() => show(l)}
              >
                <i aria-hidden="true" />
                {l}
                <span>{all.filter((m) => m.labels.includes(l)).length}</span>
              </button>
            </li>
          ))}
        </ul>
        <dl className={s.keys}>
          {[
            ["J K", "down, up"],
            ["E", "archive"],
            ["B", "later"],
            ["S", "star"],
            ["R", "answer"],
          ].map(([key, what]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{what}</dd>
            </div>
          ))}
        </dl>
      </nav>

      <section className={s.list} aria-label="Mails">
        <header>
          <h1>{words ? "Found" : title}</h1>
          <p aria-live="polite">
            {words || folder !== "inbox"
              ? `${shown.length} ${shown.length === 1 ? "mail" : "mails"}`
              : waiting
                ? `${waiting} unread`
                : "All read"}
          </p>
          <label>
            <Search aria-hidden />
            <span className={s.hidden}>Search all mails</span>
            <input
              ref={search}
              type="search"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
                if (e.key === "Enter" && shown[0]) open(shown[0].id);
              }}
            />
          </label>
        </header>
        <ul ref={list}>
          {shown.map((m) => (
            <li key={m.id} data-row={m.id} data-unread={m.unread}>
              <button
                type="button"
                aria-current={m.id === chosen ? "true" : undefined}
                onClick={() => {
                  open(m.id);
                  setReading(true);
                }}
              >
                <span className={s.who}>
                  {m.unread && <span className={s.hidden}>Unread. </span>}
                  {m.place === "sent" && "To "}
                  {m.name}
                </span>
                {m.star && <Star className={s.starred} aria-label="Starred" />}
                <span className={s.time}>{m.until ? `${m.until} Apr` : m.time}</span>
                <span className={s.subject}>{m.subject}</span>
                {m.labels.length > 0 && (
                  <span className={s.tags}>
                    {m.labels.slice(0, 2).map((l) => (
                      <span key={l} className={s.label}>
                        {l}
                      </span>
                    ))}
                    {m.labels.length > 2 && <span className={s.label}>+{m.labels.length - 2}</span>}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
        {shown.length === 0 && (
          <p className={s.empty}>
            {words ? `No mail has “${query}” in it.` : "Nothing here. Time for the wheel."}
          </p>
        )}
        <div className={s.undo} role="status" data-open={!!undo}>
          {undo && (
            <>
              <span>{undo.text}</span>
              {undo.mail && (
                <button type="button" onClick={takeBack}>
                  Undo
                </button>
              )}
            </>
          )}
        </div>
      </section>

      {mail ? (
        <Reader
          mail={mail}
          menu={menu}
          draft={drafts[mail.id] ?? ""}
          field={field}
          onMenu={setMenu}
          onBack={() => setReading(false)}
          onStar={star}
          onUnread={mark}
          onPlace={put}
          onLater={(day) => put("later", day)}
          onLabel={label}
          onDraft={(text) => setDrafts({ ...drafts, [mail.id]: text })}
          onSend={send}
        />
      ) : (
        <p className={s.nothing}>
          {shown.length ? "Choose a mail to read it here." : "Nothing to read in this folder."}
        </p>
      )}
    </div>
  );
}
