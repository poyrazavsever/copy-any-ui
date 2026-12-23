"use client";

import { Bell, Heart, Send, ThumbsUp, Trash2 } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import { LAB_PRESETS, type LabPresetName, presetCss } from "@/app/(site)/motion/motion-presets";
import { ArrowNudge } from "@/components/motion/arrow-nudge";
import { Flip } from "@/components/motion/flip";
import { GlowBorder } from "@/components/motion/glow-border";
import { HoldConfirm } from "@/components/motion/hold-confirm";
import { IconAction } from "@/components/motion/icon-action";
import { LikeBurst } from "@/components/motion/like-burst";
import { LoadingSuccess } from "@/components/motion/loading-success";
import { NumberRoll } from "@/components/motion/number-roll";
import { PlusOne } from "@/components/motion/plus-one";
import { PushButton } from "@/components/motion/push-button";
import { RotatingWords } from "@/components/motion/rotating-words";
import { Spotlight } from "@/components/motion/spotlight";
import { TextMorph } from "@/components/motion/text-morph";
import { Tilt } from "@/components/motion/tilt";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function Tile({
  tag,
  title,
  hint,
  href,
  className,
  children,
}: {
  tag: string;
  title: string;
  hint: string;
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Spotlight
      color="rgb(86 175 248 / 0.18)"
      className={cn(
        "group/tile relative flex min-h-64 flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]",
        className,
      )}
    >
      <div className="flex items-center justify-between px-5 pt-4">
        <span className="label text-white/40">{tag}</span>
        <Link
          href={href}
          scroll={false}
          className="label inline-flex items-center gap-1 text-white/40 transition-colors hover:text-white"
        >
          Recipe <ArrowNudge />
        </Link>
      </div>
      <div className="grid flex-1 place-items-center px-5 py-6">{children}</div>
      <div className="border-t border-white/[0.06] px-5 py-3.5">
        <p className="text-sm text-white">{title}</p>
        <p className="text-xs text-white/45">{hint}</p>
      </div>
    </Spotlight>
  );
}

const plans = { monthly: 24, yearly: 19 } as const;

/** Real drapeui motion recipes, live, in the motion character you pick. `short` keeps four of them. */
export function MotionPlayground({ short = false }: { short?: boolean }) {
  const [preset, setPreset] = useState<LabPresetName>("lively");
  const [period, setPeriod] = useState<keyof typeof plans>("monthly");
  const [status, setStatus] = useState(0);
  const statuses = ["Draft", "In review", "Published"];

  return (
    <div data-playground className="grid grid-cols-1 gap-6">
      <style>{presetCss(preset).replace(":root", "[data-playground]")}</style>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="label text-white/50">Motion character, from the DESIGN.md</p>
        <fieldset
          aria-label="Motion character"
          className="flex gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1"
        >
          {(Object.keys(LAB_PRESETS) as LabPresetName[]).map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={n === preset}
              onClick={() => setPreset(n)}
              className={cn(
                "label rounded-md px-3 py-1.5 transition-colors",
                n === preset ? "bg-white text-[var(--ink)]" : "text-white/60 hover:text-white",
              )}
            >
              {n}
            </button>
          ))}
        </fieldset>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile
          tag="Button"
          title="Hold to confirm"
          hint="Press and hold. It fills, then it's done."
          href="/motion/button/hold-confirm"
          className={short ? undefined : "lg:col-span-2"}
        >
          <HoldConfirm
            size="lg"
            variant="destructive"
            doneLabel="Deleted"
            prompts={["Keep holding", "Almost there"]}
            onConfirm={() => {}}
          >
            <Trash2 /> Delete project
          </HoldConfirm>
        </Tile>
        {!short && (
          <>
            <Tile
              tag="Button"
              title="Like burst"
              hint="Click the heart."
              href="/motion/button/like"
            >
              <div className="flex items-center gap-3">
                <LikeBurst size="icon-lg" variant="outline" label="Like" />
                <PlusOne variant="outline" icon={<ThumbsUp />}>
                  Upvote
                </PlusOne>
              </div>
            </Tile>
            <Tile
              tag="Button"
              title="Loading, then success"
              hint="The label waits, then a check lands."
              href="/motion/button/loading-success"
            >
              <LoadingSuccess
                action={() => new Promise((r) => setTimeout(r, 1200))}
                doneLabel="Sent"
                size="lg"
              >
                <Send /> Send invite
              </LoadingSuccess>
            </Tile>
          </>
        )}
        <Tile
          tag="Text"
          title="Numbers that roll"
          hint="Switch the billing period."
          href="/motion/text/number-roll"
        >
          <div className="grid justify-items-center gap-4">
            <div className="flex items-baseline gap-1 text-5xl tracking-tight text-white">
              <NumberRoll
                value={plans[period]}
                format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
              />
              <span className="text-base text-white/40">/mo</span>
            </div>
            <div className="flex gap-1 rounded-md border border-white/10 p-0.5">
              {(Object.keys(plans) as (keyof typeof plans)[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={p === period}
                  onClick={() => setPeriod(p)}
                  className={cn(
                    "label rounded px-2.5 py-1",
                    p === period ? "bg-white/15 text-white" : "text-white/50",
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </Tile>
        {!short && (
          <>
            <Tile
              tag="Text"
              title="Words that morph"
              hint="Shared letters glide; the rest swap."
              href="/motion/text/morph"
            >
              <button
                type="button"
                onClick={() => setStatus((s) => (s + 1) % statuses.length)}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-lg text-white"
              >
                <TextMorph text={statuses[status]} />
              </button>
            </Tile>
          </>
        )}
        <Tile
          tag="Card"
          title="Tilt with glare"
          hint="Move the pointer over it."
          href="/motion/card/tilt"
        >
          <Tilt className="rounded-xl" max={12}>
            <div className="grid h-32 w-48 content-between rounded-xl bg-gradient-to-br from-[var(--blue)] via-[var(--navy)] to-[var(--ink)] p-4 text-white ring-1 ring-white/15">
              <span className="label text-white/60">drapeui</span>
              <span className="font-mono text-sm tracking-widest">•••• 2026</span>
            </div>
          </Tilt>
        </Tile>
        {!short && (
          <>
            <Tile
              tag="Card"
              title="Flip card"
              hint="Click to turn it over."
              href="/motion/card/flip"
            >
              <Flip
                className="h-32 w-48 rounded-xl"
                front={
                  <div className="grid size-full place-items-center rounded-xl bg-white text-[var(--ink)]">
                    <span className="serif text-3xl">Harbor</span>
                  </div>
                }
                back={
                  <div className="grid size-full place-items-center rounded-xl bg-[var(--blue)] text-white">
                    <span className="font-mono text-xs">npx drapeui apply harbor</span>
                  </div>
                }
              />
            </Tile>
            <Tile
              tag="Text"
              title="Rotating words"
              hint="One word keeps changing."
              href="/motion/text/rotating-words"
              className="lg:col-span-2"
            >
              <p className="text-center text-3xl tracking-tight text-white sm:text-4xl">
                Make it feel{" "}
                <RotatingWords
                  className="serif text-[var(--sky)]"
                  words={["calm", "lively", "springy", "editorial", "playful"]}
                />
              </p>
            </Tile>
          </>
        )}
        <Tile
          tag="Button"
          title="Icons that act"
          hint="Hover or press each one."
          href="/motion/button/icon-actions"
        >
          <div className="flex gap-2">
            <IconAction act="ring" label="Notifications" variant="outline" size="icon-lg">
              <Bell />
            </IconAction>
            <IconAction act="fly" label="Send" variant="outline" size="icon-lg">
              <Send />
            </IconAction>
            <IconAction act="lid" label="Delete" variant="outline" size="icon-lg">
              <Trash2 />
            </IconAction>
          </div>
        </Tile>
        {!short && (
          <>
            <Tile tag="Button" title="A real key" hint="Push it down." href="/motion/button/push">
              <div className="flex flex-col items-center gap-4">
                <PushButton>Start game</PushButton>
                <GlowBorder radius="9999px">
                  <Button variant="ghost" className="rounded-full px-5">
                    <Heart /> Glow border
                  </Button>
                </GlowBorder>
              </div>
            </Tile>
          </>
        )}
      </div>
    </div>
  );
}
