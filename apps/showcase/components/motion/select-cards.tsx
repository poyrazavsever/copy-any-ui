"use client";

/**
 * Cards you choose one of, like plans or shipping options. They are real radio buttons, so
 * the arrow keys move the choice and screen readers hear "radio, 2 of 3, checked". The
 * chosen card's border takes the theme colour and a check springs into its corner; the
 * others stay put, so nothing on the page moves.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-select { border: 0; margin: 0; padding: 0; min-width: 0; display: grid; gap: 0.75rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); }
.drape-select__card {
  position: relative; display: grid; gap: 0.25rem; padding: 1rem 2.75rem 1rem 1rem; cursor: pointer;
  border-radius: var(--radius, 0.75rem); border: 1px solid var(--border, #ddd); background: var(--card, Canvas);
  box-shadow: 0 0 0 0 transparent;
  transition: border-color var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
    box-shadow var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out),
    background-color var(--dui-duration-base, 200ms) var(--dui-ease-out, ease-out);
}
@media (hover: hover) {
  .drape-select__card:hover { border-color: color-mix(in oklab, var(--foreground, #000) 30%, transparent); }
}
.drape-select__card:has(:checked) {
  border-color: var(--primary, currentColor);
  box-shadow: 0 0 0 1px var(--primary, currentColor);
  background: color-mix(in oklab, var(--primary, currentColor) 5%, var(--card, Canvas));
}
.drape-select__card:has(:focus-visible) { outline: 2px solid var(--ring, currentColor); outline-offset: 2px; }
.drape-select__input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; }
.drape-select__check {
  position: absolute; top: 0.9rem; right: 0.9rem; display: grid; place-items: center;
  width: 1.25rem; height: 1.25rem; border-radius: 999px; border: 1px solid var(--border, #ccc);
  transition: background-color var(--dui-duration-fast, 120ms), border-color var(--dui-duration-fast, 120ms);
}
.drape-select__check svg { width: 0.8rem; height: 0.8rem; scale: 0; transition: scale var(--dui-duration-base, 200ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-select__card:has(:checked) .drape-select__check { background: var(--primary, currentColor); border-color: var(--primary, currentColor); color: var(--primary-foreground, white); }
.drape-select__card:has(:checked) .drape-select__check svg { scale: 1; }
@media (prefers-reduced-motion: reduce) {
  .drape-select__check svg { transition: none; }
}
}
`;

export interface SelectOption {
  value: string;
  title: string;
  description?: string;
}

interface SelectCardsProps {
  /** The group's name, said before the options, e.g. "Plan". */
  legend: string;
  name: string;
  options: SelectOption[];
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function SelectCards({
  legend,
  name,
  options,
  defaultValue,
  onChange,
  className = "",
}: SelectCardsProps) {
  return (
    <fieldset className={`drape-select ${className}`}>
      <style href="drapeui-select-cards" precedence="drapeui">
        {css}
      </style>
      <legend className="sr-only">{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className="drape-select__card">
          <input
            className="drape-select__input"
            type="radio"
            name={name}
            value={o.value}
            defaultChecked={o.value === defaultValue}
            onChange={() => onChange?.(o.value)}
          />
          <span className="font-medium">{o.title}</span>
          {o.description && <span className="text-sm text-muted-foreground">{o.description}</span>}
          <span aria-hidden className="drape-select__check">
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
