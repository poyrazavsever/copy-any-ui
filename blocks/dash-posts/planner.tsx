"use client";

import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import { Board } from "./board";
import s from "./dash-posts.module.css";
import { DAYS, firstPosts, nameOf, type Post, when } from "./data";
import { Editor } from "./post";

export function Planner() {
  const [posts, setPosts] = useState<Post[]>(firstPosts);
  const [open, setOpen] = useState<number | null>(4);
  const [held, setHeld] = useState<number | null>(null);
  const [day, setDay] = useState(2);
  const [said, setSaid] = useState("");
  const [gone, setGone] = useState<Post | null>(null);
  const editor = useRef<HTMLDivElement>(null);

  const post = posts.find((p) => p.id === open);
  const ready = posts.filter((p) => p.ready).length;

  const show = () => {
    if (!matchMedia("(max-width: 1100px)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() =>
      editor.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }),
    );
  };
  const place = (id: number, toDay: number, time: number) => {
    setPosts((all) => all.map((p) => (p.id === id ? { ...p, day: toDay, time } : p)));
    setHeld(id);
    setOpen(id);
    setDay(toDay);
    const moved = posts.find((p) => p.id === id);
    setGone(null);
    if (moved) setSaid(`Now on ${when({ ...moved, day: toDay, time })}`);
  };
  /** A new post goes to the emptiest day, at noon. */
  const add = () => {
    const id = Math.max(0, ...posts.map((p) => p.id)) + 1;
    const load = DAYS.map((_, i) => posts.filter((p) => p.day === i).length);
    const free = load.indexOf(Math.min(...load));
    const fresh: Post = {
      id,
      day: free,
      time: 12,
      channel: "photo",
      picture: null,
      text: "",
      ready: false,
    };
    setPosts((all) => [...all, fresh]);
    setHeld(id);
    setOpen(id);
    setDay(free);
    setGone(null);
    setSaid(`New post on ${when(fresh)}`);
    show();
  };
  const remove = (p: Post) => {
    setPosts((all) => all.filter((o) => o.id !== p.id));
    setOpen(null);
    setGone(p);
    setSaid(`"${nameOf(p)}" is deleted`);
  };

  return (
    <div className={s.page}>
      <div className={s.main}>
        <header className={s.top}>
          <div>
            <h1>Next week</h1>
            <p>
              12 to 18 April, {ready} of {posts.length} ready
            </p>
          </div>
          <p role="status" className={s.said}>
            {said}{" "}
            {gone && (
              <button
                type="button"
                onClick={() => {
                  setPosts((all) => [...all, gone]);
                  setOpen(gone.id);
                  setGone(null);
                  setSaid("It is back");
                }}
              >
                Undo
              </button>
            )}
          </p>
          <button type="button" className={s.add} onClick={add}>
            <Plus aria-hidden="true" />
            New post
          </button>
        </header>
        <Board
          posts={posts}
          open={open}
          held={held}
          day={day}
          onDay={setDay}
          onOpen={(id) => {
            setOpen(id);
            show();
          }}
          onPlace={place}
        />
      </div>
      <div className={s.side} ref={editor}>
        {post ? (
          <Editor
            key={post.id}
            post={post}
            posts={posts}
            onChange={(part) =>
              setPosts((all) => all.map((p) => (p.id === post.id ? { ...p, ...part } : p)))
            }
            onPlace={(d, t) => place(post.id, d, t)}
            onDelete={() => remove(post)}
          />
        ) : (
          <p className={s.none}>Open a post from the week, or write a new one.</p>
        )}
      </div>
    </div>
  );
}
