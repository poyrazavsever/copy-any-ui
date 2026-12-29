import s from "./physio-pilates.module.css";
import type { Pose } from "./pose";

const COIL = `M0 0${Array.from({ length: 12 }, (_, i) => `Q${(i * 100) / 12 + 100 / 24} ${i % 2 ? 13 : -13} ${(((i + 1) * 100) / 12).toFixed(2)} 0`).join("")}`;

/** The machine and the person on it. `data-p` marks what the breath moves. */
export function Reformer({ pose, riser = false }: { pose: Pose; riser?: boolean }) {
  return (
    <g className={s.reformer}>
      {riser && (
        <>
          <path className={s.line} d={pose.strap} data-p="strap" />
          <path className={s.line} d="M133 298V168" />
          <circle className={s.part} cx="133" cy="168" r="8" />
        </>
      )}
      <path className={s.line} d={COIL} transform={pose.spring} data-p="spring" />
      <path className={s.line} d="M828 298L816 156" />
      <rect
        className={s.part}
        x={riser ? 112 : 262}
        y="298"
        width={riser ? 738 : 588}
        height="18"
      />
      <path className={s.line} d={`${riser ? "M136 316V330M" : "M286 316V330M"}826 316V330`} />
      <circle className={s.solid} cx="816" cy="156" r="11" />
      <g transform={pose.carriage} data-p="carriage">
        <circle className={s.part} cx="400" cy="291" r="7" />
        <circle className={s.part} cx="670" cy="291" r="7" />
        <rect className={s.part} x="431" y="214" width="15" height="54" rx="6" />
        <rect className={s.solid} x="352" y="264" width="359" height="20" rx="5" />
      </g>
      <path className={s.contour} d={pose.body} data-p="body" />
      <path className={s.torso} d={pose.torso} data-p="torso" />
      <path className={s.legs} d={pose.legs} data-p="legs" />
      <path className={s.skin} d={pose.skin} data-p="skin" />
      <path className={s.legs} d={pose.hair} data-p="hair" />
      <path className={s.contour} d={pose.reach} data-p="reach" />
      <path className={s.torso} d={pose.arm} data-p="arm" />
      <path className={s.skin} d={pose.hand} data-p="hand" />
    </g>
  );
}
