import { useState } from "react";
import { DAYS, DOCTORS, type Mode, type Person, REASONS } from "./data";
import { ageOn, canSee, keyOf, type Slot, slotsFor } from "./schedule";

export type Details = { name: string; parent: string; born: string; phone: string; note: string };
export type Errors = Partial<Record<keyof Details | "reason" | "doctor" | "slot", string>>;
export type Step = 0 | 1 | 2 | 3 | 4;

const EMPTY: Details = { name: "", parent: "", born: "", phone: "", note: "" };

/** The whole booking in one place. Everything that no longer fits an answer is let go. */
export function useBooking() {
  const [step, setStep] = useState<Step>(0);
  const [reasonId, setReasonId] = useState("");
  const [person, setPerson] = useState<Person>("me");
  const [wantedMode, setMode] = useState<Mode>("here");
  const [wantedDoctor, setDoctor] = useState("");
  const [picked, setPicked] = useState("");
  const [details, setDetails] = useState<Details>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [booked, setBooked] = useState<Slot | null>(null);
  const [cancelled, setCancelled] = useState(false);

  const reason = REASONS.find((r) => r.id === reasonId);
  const mode: Mode = reason && !reason.modes.includes(wantedMode) ? "here" : wantedMode;
  const wanted = DOCTORS.find((d) => d.id === wantedDoctor);
  const doctorId = wanted && !canSee(wanted, person, mode) ? "" : wantedDoctor;
  const slots = reason && doctorId ? slotsFor(reason, person, mode, doctorId) : [];
  const slot = slots.find((v) => keyOf(v) === picked);
  const doctor = DOCTORS.find((d) => d.id === (slot?.doctor ?? doctorId));

  const check = (at: Step): Errors => {
    if (at === 0) return reason ? {} : { reason: "Choose what it is about, roughly is enough." };
    if (at === 1)
      return doctorId ? {} : { doctor: "Choose a doctor, or the first one who is free." };
    if (at === 2) return slot ? {} : { slot: "Choose one of the free hours." };
    const e: Errors = {};
    const age = ageOn(details.born, DAYS[slot?.day ?? 0].iso);
    if (details.name.trim().length < 2)
      e.name = person === "child" ? "Write your child's full name." : "Write your full name.";
    if (person === "child" && details.parent.trim().length < 2)
      e.parent = "Write your own name, so we know who is coming along.";
    if (age === null) e.born = "Write day, month and year, for example 4/9/1988.";
    else if (person === "me" && age < 16)
      e.born = `That makes you ${age}. Under 16, go back and choose "my child".`;
    else if (person === "child" && age >= 16)
      e.born = `That makes your child ${age}. From 16 on, choose "me".`;
    const digits = details.phone.replace(/\D/g, "").length;
    if (digits < 10)
      e.phone = digits
        ? `That is ${digits} digits. A full number has at least 10.`
        : "We need a number in case the hour changes.";
    return e;
  };

  /** A new answer takes the old complaint away. */
  const answer =
    <T>(set: (v: T) => void) =>
    (v: T) => {
      setErrors({});
      set(v);
    };

  const go = (to: Step) => {
    setErrors({});
    setStep(to);
  };

  const next = (): Errors => {
    const e = check(step);
    setErrors(e);
    if (Object.keys(e).length) return e;
    if (step === 3 || (booked && step === 2)) {
      setBooked(slot ?? null);
      setCancelled(false);
      setStep(4);
    } else setStep((step + 1) as Step);
    return e;
  };

  return {
    step,
    reason,
    person,
    mode,
    doctorId,
    doctor,
    slots,
    slot,
    details,
    errors,
    booked,
    cancelled,
    setPerson,
    setMode,
    setDoctor: answer(setDoctor),
    setReason: answer(setReasonId),
    pick: answer((v: Slot) => setPicked(keyOf(v))),
    write: (key: keyof Details, value: string) => {
      setDetails({ ...details, [key]: value });
      if (errors[key]) setErrors({ ...errors, [key]: undefined });
    },
    go,
    next,
    cancel: () => setCancelled(true),
    restart: () => {
      setReasonId("");
      setDoctor("");
      setPicked("");
      setBooked(null);
      setCancelled(false);
      go(0);
    },
  };
}

export type BookingState = ReturnType<typeof useBooking>;
