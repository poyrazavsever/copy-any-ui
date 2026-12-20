"use client";

import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { ConfirmDelete } from "@/components/motion/confirm-delete";
import { HoldConfirm } from "@/components/motion/hold-confirm";
import { BusyButton, LoadingDots } from "@/components/motion/loading-dots";
import { LoadingSuccess } from "@/components/motion/loading-success";
import { ScratchReveal } from "@/components/motion/scratch-reveal";
import { UndoSend } from "@/components/motion/undo-send";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    __labSubmits?: number;
  }
}

/** Counts how many times the stand-in request was sent, on the page and for the test. */
function useSubmits() {
  const [count, setCount] = useState(0);
  const send = () =>
    new Promise<void>((resolve) => {
      window.__labSubmits = (window.__labSubmits ?? 0) + 1;
      setCount((c) => c + 1);
      setTimeout(resolve, 900);
    });
  const note = (
    <p className="text-sm text-muted-foreground">
      Requests sent: <span data-submits>{count}</span>
    </p>
  );
  return { send, note };
}

export function LoadingDemo() {
  const { send, note } = useSubmits();
  return (
    <div className="grid justify-items-center gap-4">
      <div className="flex items-center gap-3">
        <LoadingSuccess data-probe size="lg" action={send} doneLabel="Saved">
          Save changes
        </LoadingSuccess>
        <Button size="lg" variant="outline">
          Cancel
        </Button>
      </div>
      {note}
    </div>
  );
}

/** Anti-pattern: the label is swapped for a shorter one, so the button and its neighbour jump. */
export function WidthJumpBad() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <Button
        data-probe
        size="lg"
        onClick={() => {
          setBusy(true);
          setTimeout(() => setBusy(false), 1400);
        }}
      >
        {busy ? <LoaderCircle className="animate-spin" /> : "Save changes"}
      </Button>
      <Button size="lg" variant="outline">
        Cancel
      </Button>
    </div>
  );
}

/** Anti-pattern: nothing stops a second press while the first request is out. */
export function DoubleSubmitBad() {
  const { send, note } = useSubmits();
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid justify-items-center gap-4">
      <Button
        data-probe
        size="lg"
        onClick={async () => {
          setBusy(true);
          await send();
          setBusy(false);
        }}
      >
        <span className="drape-dots-label">
          <span aria-hidden={busy}>Place order</span>
          <span aria-hidden={!busy}>
            Placing order
            <LoadingDots />
          </span>
        </span>
      </Button>
      {note}
    </div>
  );
}

export function BusyDemo() {
  const { send, note } = useSubmits();
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid justify-items-center gap-4">
      <div className="flex items-center gap-3">
        <BusyButton
          data-probe
          size="lg"
          busy={busy}
          busyLabel="Placing order"
          onClick={async () => {
            setBusy(true);
            await send();
            setBusy(false);
          }}
        >
          Place order
        </BusyButton>
        <Button size="lg" variant="outline">
          Cancel
        </Button>
      </div>
      {note}
    </div>
  );
}

export function HoldDemo() {
  const [confirmed, setConfirmed] = useState(0);
  return (
    <div className="grid justify-items-center gap-4">
      <HoldConfirm
        data-probe
        size="lg"
        variant="destructive"
        doneLabel="Deleted"
        prompts={["Keep holding", "Almost there"]}
        onConfirm={() => {
          window.__labSubmits = (window.__labSubmits ?? 0) + 1;
          setConfirmed((c) => c + 1);
        }}
      >
        Hold to delete
      </HoldConfirm>
      <p className="text-sm text-muted-foreground">
        Confirmed: <span data-submits>{confirmed}</span>. Reload to try again.
      </p>
    </div>
  );
}

export function ConfirmDemo() {
  const [files, setFiles] = useState(["Quarterly report.pdf", "Brand guide.fig", "Launch plan.md"]);
  return (
    <ul className="w-full max-w-xl divide-y rounded-2xl border">
      {files.map((f, i) => (
        <li
          key={f}
          data-probe={i === 0 ? "" : undefined}
          className="flex items-center justify-between gap-4 py-2 pr-2 pl-5"
        >
          <span className="min-w-0 truncate font-medium">{f}</span>
          <ConfirmDelete
            label={`Delete ${f}`}
            onConfirm={() => setFiles((all) => all.filter((x) => x !== f))}
          />
        </li>
      ))}
      {files.length === 0 && (
        <li className="p-5 text-sm text-muted-foreground">All gone. Reload to try again.</li>
      )}
    </ul>
  );
}

export function UndoDemo() {
  const [sent, setSent] = useState(0);
  return (
    <div className="grid justify-items-center gap-4">
      <UndoSend data-probe size="lg" wait={5} onSend={() => setSent((n) => n + 1)} />
      <p className="text-sm text-muted-foreground">
        Messages sent: <span data-submits>{sent}</span>
      </p>
    </div>
  );
}

export function ScratchDemo() {
  return (
    <div data-probe>
      <ScratchReveal label="Scratch me">
        <div className="grid w-72 place-items-center gap-1 bg-primary px-6 py-8 text-primary-foreground">
          <span className="text-sm opacity-80">Your code</span>
          <span className="font-mono text-2xl font-bold tracking-widest">DRAPE-20</span>
        </div>
      </ScratchReveal>
    </div>
  );
}
