"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { services } from "./data";
import s from "./plumber.module.css";

type Ctx = {
  open: boolean;
  setOpen: (v: boolean) => void;
  job: string;
  setJob: (id: string) => void;
};
const Booking = createContext<Ctx | null>(null);
const useBooking = () => {
  const ctx = useContext(Booking);
  if (!ctx) throw new Error("useBooking needs <BookingProvider>");
  return ctx;
};

export function BookingProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [job, setJob] = useState(services[0].id);
  const value = useMemo(() => ({ open, setOpen, job, setJob }), [open, job]);
  return <Booking value={value}>{children}</Booking>;
}

/** Any link to the booking section also turns the valve once you are there. */
export function BookLink({
  children,
  className,
  job,
  label,
}: {
  children: ReactNode;
  className?: string;
  job?: string;
  label?: string;
}) {
  const { setOpen, setJob } = useBooking();
  return (
    // biome-ignore lint/a11y/useValidAnchor: it does navigate to the section, the click only turns the valve as well
    <a
      href="#book"
      className={className}
      aria-label={label}
      onClick={() => {
        if (job) setJob(job);
        setTimeout(() => setOpen(true), 700);
      }}
    >
      {children}
    </a>
  );
}

const SLOTS = ["Morning, 8 to 12", "Afternoon, 12 to 5", "First thing tomorrow"];

export function Valve() {
  const { open, setOpen, job, setJob } = useBooking();
  const [slot, setSlot] = useState(SLOTS[0]);
  const [done, setDone] = useState("");
  const result = useRef<HTMLDivElement>(null);
  const toggle = useCallback(() => setOpen(!open), [open, setOpen]);

  useEffect(() => {
    if (done) result.current?.focus();
  }, [done]);

  return (
    <div className={s.bench} data-open={open || undefined}>
      <div className={s.valve}>
        <span className={s.stub} data-pipe="valve" />
        {/* biome-ignore lint/performance/noImgElement: small transparent render */}
        <img src="/blocks/plumber/vH.webp" alt="" width={420} height={420} loading="lazy" />
        <span className={s.tube} aria-hidden="true">
          <i className={s.water} />
        </span>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls="plumber-form"
          aria-label={
            open
              ? "Close the valve and hide the booking form"
              : "Open the valve and show the booking form"
          }
        >
          {/* biome-ignore lint/performance/noImgElement: small transparent render */}
          <img src="/blocks/plumber/hand.webp" alt="" width={460} height={460} loading="lazy" />
        </button>
      </div>

      <div className={s.basin}>
        <div className={s.flood} aria-hidden="true" />
        <div className={s.dry} inert={open}>
          <h3>Rather talk?</h3>
          <a href="tel:+441175550139">0117 555 0139</a>
          <p>
            Burst pipe? Same number, day and night. Shut the stopcock first, it is usually under the
            sink.
          </p>
        </div>
        <div id="plumber-form" className={s.wet} inert={!open}>
          {done ? (
            <div ref={result} tabIndex={-1} role="status" className={s.done}>
              <h3>Thank you, {done}</h3>
              <p>
                {slot}, {services.find((x) => x.id === job)?.name.toLowerCase()}. Someone will text
                you today with a name, a van number and a price to say yes or no to.
              </p>
              <button type="button" className={s.ghost} onClick={() => setDone("")}>
                Book something else
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setDone(
                  `${new FormData(e.currentTarget).get("name")}`.trim().split(" ")[0] ||
                    "neighbour",
                );
              }}
            >
              <label>
                What needs doing?
                <select value={job} onChange={(e) => setJob(e.target.value)}>
                  {services.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </label>
              <fieldset>
                <legend>When suits you?</legend>
                {SLOTS.map((x) => (
                  <label key={x}>
                    <input
                      type="radio"
                      name="slot"
                      checked={slot === x}
                      onChange={() => setSlot(x)}
                    />
                    <span>{x}</span>
                  </label>
                ))}
              </fieldset>
              <div>
                <label>
                  Name
                  <input name="name" required autoComplete="name" />
                </label>
                <label>
                  Phone
                  <input name="phone" type="tel" required autoComplete="tel" />
                </label>
              </div>
              <label>
                Street and postcode
                <input name="address" required autoComplete="street-address" />
              </label>
              <button type="submit" className={s.copper}>
                Send it to the van
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
