"use client";

import { useLockout } from "./lockout";
import s from "./locksmith.module.css";
import { DISTRICTS, NIGHT_MINUTES } from "./rules";

export function Districts() {
  const { district, setDistrict } = useLockout();
  return (
    <fieldset className={s.districts} aria-labelledby="districts-title">
      <p id="districts-title">At your door in about</p>
      <div>
        {DISTRICTS.map(({ name, minutes }) => (
          <label key={name}>
            <input
              type="radio"
              name="district"
              checked={district === name}
              onChange={() => setDistrict(name)}
            />
            <span>{name}</span>
            <b>{minutes} min</b>
          </label>
        ))}
      </div>
      <small>At night add {NIGHT_MINUTES} minutes.</small>
    </fieldset>
  );
}
