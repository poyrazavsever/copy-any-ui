import { Check, ChevronDown } from "lucide-react";
import { ROLES, type RoleId } from "./data";
import s from "./team-settings.module.css";

/** A role is a word. Click it and choose another. */
export function RoleWord({
  value,
  label,
  onChange,
}: {
  value: RoleId;
  label: string;
  onChange: (role: RoleId) => void;
}) {
  return (
    <span className={s.roleWord}>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as RoleId)}
      >
        {ROLES.map((role) => (
          <option key={role.id} value={role.id}>
            {role.name}
          </option>
        ))}
      </select>
      <ChevronDown size={16} aria-hidden="true" />
    </span>
  );
}

export function Tick({
  checked,
  some,
  label,
  onChange,
}: {
  checked: boolean;
  some?: boolean;
  label: string;
  onChange: () => void;
}) {
  return (
    <label className={s.tick}>
      <input type="checkbox" checked={checked} onChange={onChange} aria-label={label} />
      <span aria-hidden="true" data-some={some}>
        {some ? <i /> : <Check size={14} strokeWidth={3} />}
      </span>
    </label>
  );
}

export function Switch({
  on,
  label,
  locked,
  onChange,
}: {
  on: boolean;
  label: string;
  locked?: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={locked}
      className={s.switch}
      onClick={onChange}
    >
      <span />
    </button>
  );
}
