import type { ReactNode } from "react";
import type { ToolId } from "./data";

/** Six own marks on a 64 grid, two flat colours each. */
const MARKS: Record<ToolId, ReactNode> = {
  calendar: (
    <>
      <path d="M4 32A28 28 0 0 1 32 4h28v28a28 28 0 0 1-28 28H4Z" fill="#3b9b62" />
      <path d="M4 60 60 4v28a28 28 0 0 1-28 28Z" fill="#24754a" />
    </>
  ),
  till: (
    <>
      <circle cx="32" cy="51" r="10" fill="#35193f" />
      <path d="M8 50V28a24 24 0 0 1 48 0v22Z" fill="#f6ae2d" />
      <path d="M32 4a24 24 0 0 1 24 24v22H32Z" fill="#e0920f" />
    </>
  ),
  mail: (
    <>
      <path d="M32 2c11 13 21 22 21 36a21 21 0 0 1-42 0C11 24 21 15 32 2Z" fill="#3f62e0" />
      <path
        d="m19 33 13 11 13-11"
        fill="none"
        stroke="#fff"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="5"
      />
    </>
  ),
  accounts: (
    <>
      <path d="M6 34h12v26H6Zm20-12h12v38H26ZM46 4h12v56H46Z" fill="#0f9488" />
      <path d="M6 34 18 22v38H6Zm20-12 12-10v48H26Z" fill="#0f9488" />
      <path d="M46 4h12v56H46Z" fill="#0a6a62" />
    </>
  ),
  lock: (
    <>
      <path d="M8 60V28a24 24 0 0 1 48 0v32Z" fill="#e8553f" />
      <path d="M32 21a8 8 0 0 1 4 14.9L39 50H25l3-14.1A8 8 0 0 1 32 21Z" fill="#fff" />
    </>
  ),
  newsletter: (
    <>
      <path d="M6 12 32 22v38L6 50Z" fill="#a783dc" />
      <path d="M58 12 32 22v38l26-10Z" fill="#7c50bd" />
    </>
  ),
};

export function Mark({ id, className }: { id: ToolId; className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 64 64">
      {MARKS[id]}
    </svg>
  );
}
