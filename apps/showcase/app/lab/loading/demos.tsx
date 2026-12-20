"use client";

import { useEffect, useRef, useState } from "react";
import { DelayedSpinner } from "@/components/motion/delayed-spinner";
import { FieldError } from "@/components/motion/field-error";
import { ProgressBar } from "@/components/motion/progress-bar";
import { StateSwap } from "@/components/motion/state-swap";
import { Toaster, useToaster } from "@/components/motion/toaster";
import { Button } from "@/components/ui/button";

const RESULTS = ["Invoice #1042 · Paid", "Invoice #1041 · Due Friday", "Invoice #1040 · Paid"];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Three loads of different lengths; `delayed` decides whether the spinner waits before it shows. */
export function SpinnerDemo({ delayed }: { delayed: boolean }) {
  const [pending, setPending] = useState(false);
  const [rows, setRows] = useState<string[] | null>(null);
  const run = async (ms: number) => {
    setRows(null);
    setPending(true);
    await sleep(ms);
    setPending(false);
    setRows(RESULTS);
  };
  return (
    <div className="mx-auto grid w-full max-w-xl gap-4 rounded-2xl border bg-card p-6">
      <div className="flex flex-wrap gap-2">
        <Button data-load="100" variant="outline" size="sm" onClick={() => run(100)}>
          Fast (100ms)
        </Button>
        <Button data-load="400" variant="outline" size="sm" onClick={() => run(400)}>
          Just over (400ms)
        </Button>
        <Button data-load="1500" variant="outline" size="sm" onClick={() => run(1500)}>
          Slow (1.5s)
        </Button>
      </div>
      <div className="grid min-h-28 content-start gap-2" aria-busy={pending}>
        {delayed ? (
          <DelayedSpinner pending={pending} label="Loading invoices" showLabel />
        ) : (
          pending && (
            <span
              role="status"
              data-spinner=""
              className="inline-flex items-center gap-2 text-sm text-muted-foreground"
            >
              <span className="size-4 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground" />
              Loading invoices
            </span>
          )
        )}
        {rows?.map((r) => (
          <div key={r} className="rounded-lg border px-3 py-2 text-sm">
            {r}
          </div>
        ))}
      </div>
    </div>
  );
}

/** An upload whose progress reports arrive in uneven jumps. */
export function ProgressDemo() {
  const [value, setValue] = useState<number | undefined>(0);
  const [phase, setPhase] = useState<"idle" | "upload" | "process" | "done">("idle");
  const run = async () => {
    setPhase("upload");
    let v = 0;
    setValue(0);
    while (v < 1) {
      await sleep(350 + Math.random() * 250);
      v = Math.min(1, v + 0.12 + Math.random() * 0.2);
      setValue(v);
    }
    await sleep(350);
    setPhase("process");
    setValue(undefined);
    await sleep(1600);
    setPhase("done");
    setValue(1);
  };
  const label =
    phase === "upload"
      ? `Uploading report.pdf · ${Math.round((value ?? 0) * 100)}%`
      : phase === "process"
        ? "Processing…"
        : phase === "done"
          ? "Uploaded"
          : "report.pdf · 4.2 MB";
  return (
    <div className="mx-auto grid w-full max-w-xl gap-3 rounded-2xl border bg-card p-6">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium" aria-live="polite">
          {label}
        </span>
        <Button size="sm" onClick={run} disabled={phase === "upload" || phase === "process"}>
          Upload
        </Button>
      </div>
      <div data-probe>
        <ProgressBar value={value} label="Upload progress" />
      </div>
    </div>
  );
}

type PanelState = "loading" | "list" | "empty" | "error";

/** One panel, four states; the section under it must glide, not jump. */
export function StateDemo() {
  const [state, setState] = useState<PanelState>("loading");
  return (
    <div className="mx-auto grid w-full max-w-xl gap-4">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Show state</legend>
        {(["loading", "list", "empty", "error"] as const).map((s) => (
          <Button
            key={s}
            data-state-button={s}
            variant={s === state ? "default" : "outline"}
            size="sm"
            onClick={() => setState(s)}
          >
            {s}
          </Button>
        ))}
      </fieldset>
      <div className="rounded-2xl border bg-card p-5">
        <h3 className="mb-3 font-heading text-lg font-semibold">Invoices</h3>
        <StateSwap stateKey={state}>
          {state === "loading" && (
            <div className="grid gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-9 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          )}
          {state === "list" && (
            <div className="grid gap-2">
              {[...RESULTS, "Invoice #1039 · Paid", "Invoice #1038 · Refunded"].map((r) => (
                <div key={r} className="rounded-lg border px-3 py-2 text-sm">
                  {r}
                </div>
              ))}
            </div>
          )}
          {state === "empty" && (
            <div className="grid justify-items-center gap-1 py-4 text-center">
              <p className="font-medium">No invoices yet</p>
              <p className="text-sm text-muted-foreground">
                They'll show up here after your first sale.
              </p>
            </div>
          )}
          {state === "error" && (
            <div className="grid justify-items-start gap-2">
              <p className="text-sm font-medium text-destructive">Couldn't load invoices.</p>
              <Button size="sm" variant="outline" onClick={() => setState("loading")}>
                Try again
              </Button>
            </div>
          )}
        </StateSwap>
      </div>
      <div
        data-below
        className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground"
      >
        The next section on the page. Watch how it moves when the panel above changes.
      </div>
    </div>
  );
}

interface Comment {
  id: number;
  text: string;
  status: "sending" | "sent" | "failed";
}

/** A comment appears the moment you send it, then settles or says it failed. */
export function OptimisticDemo() {
  const [comments, setComments] = useState<Comment[]>([
    { id: 1, text: "Looks great, ship it.", status: "sent" },
  ]);
  const [text, setText] = useState("Can we try the darker blue?");
  const [fail, setFail] = useState(false);
  const id = useRef(2);
  const send = async (body: string, existing?: number) => {
    const cid = existing ?? id.current++;
    setComments((all) =>
      existing
        ? all.map((c) => (c.id === cid ? { ...c, status: "sending" } : c))
        : [...all, { id: cid, text: body, status: "sending" }],
    );
    await sleep(900);
    setComments((all) =>
      all.map((c) => (c.id === cid ? { ...c, status: fail ? "failed" : "sent" } : c)),
    );
  };
  return (
    <div className="mx-auto grid w-full max-w-xl gap-4 rounded-2xl border bg-card p-6">
      <ul className="grid gap-2" aria-live="polite">
        {comments.map((c) => (
          <li
            key={c.id}
            data-comment={c.status}
            className={`rounded-lg border px-3 py-2 text-sm transition-[opacity,border-color] duration-300 ${c.status === "sending" ? "opacity-60" : ""} ${c.status === "failed" ? "border-destructive/50" : ""}`}
            style={{ animation: "lab-in var(--dui-duration-base) var(--dui-ease-out) both" }}
          >
            <p>{c.text}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {c.status === "sending" && "Sending…"}
              {c.status === "sent" && "Sent"}
              {c.status === "failed" && (
                <span className="text-destructive">
                  Couldn't send.{" "}
                  <button
                    type="button"
                    className="font-medium underline"
                    onClick={() => send(c.text, c.id)}
                  >
                    Try again
                  </button>
                </span>
              )}
            </p>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) send(text.trim());
          setText("");
        }}
      >
        <input
          aria-label="Comment"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="h-9 flex-1 rounded-md border bg-background px-3 text-sm"
        />
        <Button data-probe type="submit" size="sm">
          Send
        </Button>
      </form>
      <label className="flex items-center gap-2 text-xs text-muted-foreground">
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> Make
        the next send fail
      </label>
      <style>
        {
          "@keyframes lab-in { from { opacity: 0; transform: translateY(6px); } } @media (prefers-reduced-motion: reduce) { [data-comment] { animation: none !important; } }"
        }
      </style>
    </div>
  );
}

export function ToastDemo() {
  const toaster = useToaster();
  return (
    <div className="mx-auto grid w-full max-w-xl justify-items-start gap-3 rounded-2xl border bg-card p-6">
      <p className="text-sm text-muted-foreground">
        Each button leaves a message in the corner. Rest the pointer on one to keep it.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button data-probe size="sm" onClick={() => toaster.show({ message: "Changes saved" })}>
          Save
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            toaster.show({
              message: "Invoice deleted",
              action: {
                label: "Undo",
                onClick: () => toaster.show({ message: "Invoice restored" }),
              },
            })
          }
        >
          Delete
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => toaster.show({ message: "Couldn't upload report.pdf", tone: "error" })}
        >
          Fail an upload
        </Button>
      </div>
      <Toaster {...toaster} duration={4000} />
    </div>
  );
}

export function FieldDemo() {
  const [email, setEmail] = useState("ada@example");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (error && /^\S+@\S+\.\S+$/.test(email)) setError("");
  }, [email, error]);
  return (
    <form
      noValidate
      className="mx-auto grid w-full max-w-md gap-4 rounded-2xl border bg-card p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
          setError("Enter an email address like name@example.com.");
          setAttempt((a) => a + 1);
          setSent(false);
        } else setSent(true);
      }}
    >
      <FieldError label="Email" error={error} attempt={attempt}>
        {(props) => (
          <input
            {...props}
            data-probe
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring ${error ? "border-destructive" : ""}`}
          />
        )}
      </FieldError>
      <div data-below className="flex items-center gap-3">
        <Button type="submit">Join the waitlist</Button>
        {sent && <span className="text-sm text-muted-foreground">You're on the list.</span>}
      </div>
    </form>
  );
}

/** Anti-pattern: results arrive with no space kept for them, and everything below jumps. */
export function JumpDemo() {
  const [rows, setRows] = useState<string[] | null>(null);
  const load = async () => {
    setRows(null);
    await sleep(700);
    setRows([...RESULTS, "Invoice #1039 · Paid"]);
  };
  return (
    <div className="mx-auto grid w-full max-w-xl gap-4">
      <div className="rounded-2xl border bg-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-heading text-lg font-semibold">Invoices</h3>
          <Button data-probe size="sm" variant="outline" onClick={load}>
            Load
          </Button>
        </div>
        {rows?.map((r) => (
          <div key={r} className="mt-2 rounded-lg border px-3 py-2 text-sm">
            {r}
          </div>
        ))}
      </div>
      <div
        data-below
        className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground"
      >
        The next section on the page. Try to click something here while the list loads.
      </div>
    </div>
  );
}
