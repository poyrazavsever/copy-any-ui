import s from "./guided-hikes.module.css";

/** A small walker with a pack, feet on 0 0. `km` moves the legs. */
export function Walker({ km }: { km: number }) {
  const swing = Math.round(Math.sin(km * 26) * 26);
  return (
    <svg className={s.walker} viewBox="-26 -64 52 66" aria-hidden="true">
      <path d="M14-32L19 0" className={s.pole} />
      <path d="M0-26V-2" className={s.leg} transform={`rotate(${swing} 0 -26)`} />
      <path d="M0-26V-2" className={s.leg} transform={`rotate(${-swing} 0 -26)`} />
      <rect x="-17" y="-49" width="15" height="22" rx="5" className={s.pack} />
      <path d="M0-28L3-44" className={s.body} />
      <path d="M4-43L14-33" className={s.arm} />
      <circle cx="6" cy="-56" r="6.500" className={s.head} />
    </svg>
  );
}
