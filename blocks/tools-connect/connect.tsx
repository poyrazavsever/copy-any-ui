"use client";

import { Check, Plus } from "lucide-react";
import { useEffect, useRef } from "react";
import { PRODUCT, TOOLS, type Tool } from "./data";
import { Lines } from "./lines";
import { Mark } from "./marks";
import { Panel } from "./panel";
import s from "./tools-connect.module.css";
import { useSending } from "./use-sending";

const SIDES = [TOOLS.slice(0, 3), TOOLS.slice(3)];

export function Connect() {
  const { shown, connected, run, done, send, pick, disconnect } = useSending();
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLDivElement>(null);
  const isOn = (tool: Tool) => connected.includes(tool.id);
  const arrived = { over: done.over > 0, back: done.back > 0 };

  // The first delivery leaves once, when the section comes into view.
  const first = useRef(true);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (first.current) send(TOOLS[0]);
        first.current = false;
      },
      { threshold: 0.35 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [send]);

  const choose = (tool: Tool) => {
    first.current = false;
    pick(tool);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.current?.scrollIntoView({
      block: "nearest",
      behavior: still ? "auto" : "smooth",
    });
  };

  const disconnectShown = () => {
    first.current = false;
    disconnect();
    main.current?.querySelector<HTMLElement>("button")?.focus();
  };

  const tiles = (side: Tool[]) => (
    <ul className={s.tiles}>
      {side.map((tool) => (
        <li key={tool.id}>
          <button
            aria-pressed={tool === shown}
            className={s.tile}
            data-on={isOn(tool) || undefined}
            onClick={() => choose(tool)}
            type="button"
          >
            <Mark className={s.mark} id={tool.id} />
            <span className={s.name}>{tool.name}</span>
            <span className={s.kind}>{tool.kind}</span>
            <span className={s.state}>
              {isOn(tool) ? (
                <Check aria-hidden="true" size={17} strokeWidth={3} />
              ) : (
                <Plus aria-hidden="true" size={18} strokeWidth={2.4} />
              )}
              <span className={s.hidden}>{isOn(tool) ? "Connected" : "Not connected"}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );

  const lines = (side: Tool[], flipped: boolean) => (
    <Lines arrived={arrived} flipped={flipped} isOn={isOn} run={run} shown={shown} tools={side} />
  );

  return (
    <section aria-labelledby="tools-connect-title" className={s.section}>
      <header className={s.intro}>
        <h2 id="tools-connect-title">
          <span>Keep your calendar,</span> <span>your till and your door lock.</span>
        </h2>
        <p>
          {PRODUCT} takes the bookings and passes them on. Pick a tool to see what it gets and what
          it sends back.
        </p>
      </header>
      <div className={s.stage} ref={stage}>
        {tiles(SIDES[0])}
        {lines(SIDES[0], false)}
        <div className={s.middle} ref={main}>
          <Panel
            count={connected.length}
            done={done}
            on={isOn(shown)}
            onConnect={() => choose(shown)}
            onDisconnect={disconnectShown}
            onSend={() => choose(shown)}
            ref={panel}
            tool={shown}
          />
        </div>
        {lines(SIDES[1], true)}
        {tiles(SIDES[1])}
      </div>
      <p aria-live="polite" className={s.hidden}>
        {isOn(shown)
          ? `${shown.name} is connected. ${shown.over.length} things go over, ${shown.back.length} come back.`
          : `${shown.name} is not connected.`}
      </p>
    </section>
  );
}
