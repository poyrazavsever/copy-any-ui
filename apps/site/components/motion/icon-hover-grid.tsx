import type { ReactNode } from "react";

/**
 * Sixteen outline icons, each with its own small move when its button is hovered or
 * focused: the gear turns a notch, the envelope flap opens, the lock's shackle lifts, rain
 * falls from the cloud, the plane flies off and comes back, the pin bounces, the battery
 * charges, the folder opens, the bulb lights, the Wi-Fi arcs come in one by one, the clock
 * runs an hour, the phone buzzes, the speaker sends out waves.
 *
 * Put `className="dhg-host"` on the element that should trigger it (usually the button
 * that holds the icon); `data-play="true"` on the host plays it without a pointer. Hover
 * only applies on devices that can hover. With reduced motion nothing moves.
 */
export type HoverIconName =
  | "settings"
  | "mail"
  | "lock"
  | "weather"
  | "send"
  | "refresh"
  | "camera"
  | "location"
  | "battery"
  | "folder"
  | "favourite"
  | "idea"
  | "wifi"
  | "clock"
  | "phone"
  | "sound";

export const HOVER_ICONS: { name: HoverIconName; label: string; move: string }[] = [
  { name: "settings", label: "Settings", move: "The gear turns one notch." },
  { name: "mail", label: "Mail", move: "The envelope flap folds open." },
  { name: "lock", label: "Lock", move: "The shackle lifts out of the body." },
  { name: "weather", label: "Weather", move: "The cloud drifts and two drops fall." },
  { name: "send", label: "Send", move: "The plane flies off and comes back." },
  { name: "refresh", label: "Refresh", move: "The arrow makes one full turn." },
  { name: "camera", label: "Camera", move: "The lens closes and the flash fires." },
  { name: "location", label: "Location", move: "The pin hops twice and lands." },
  { name: "battery", label: "Battery", move: "The cell charges in four steps." },
  { name: "folder", label: "Folder", move: "The front leans back to open." },
  { name: "favourite", label: "Favourite", move: "The star turns one point and swells." },
  { name: "idea", label: "Idea", move: "The bulb fills and its rays come out." },
  { name: "wifi", label: "Wi-Fi", move: "The arcs light up from the dot outward." },
  { name: "clock", label: "Clock", move: "The minute hand runs a full hour." },
  { name: "phone", label: "Phone", move: "The phone buzzes side to side." },
  { name: "sound", label: "Sound", move: "Two waves leave the speaker." },
];

// [selector inside the icon, declarations] — applied on hover, focus-visible and data-play.
const RULES: [string, string][] = [
  ['[data-i="settings"] .gear', "transform: rotate(45deg);"],
  ['[data-i="mail"] .flap', "transform: scaleY(-1);"],
  ['[data-i="lock"] .shackle', "transform: translateY(-2.6px);"],
  ['[data-i="weather"] .cloud', "animation: dhg-drift 900ms ease-in-out;"],
  ['[data-i="weather"] .drop', "animation: dhg-rain 700ms ease-in both;"],
  ['[data-i="send"] .plane', "animation: dhg-fly 720ms var(--dui-ease-in-out, ease-in-out);"],
  ['[data-i="refresh"] .turn', "animation: dhg-spin 620ms var(--dui-ease-out, ease-out);"],
  ['[data-i="camera"] .lens', "animation: dhg-shutter 520ms var(--dui-ease-out, ease-out);"],
  ['[data-i="camera"] .flash', "animation: dhg-flash 520ms ease-out;"],
  ['[data-i="location"] .pin', "animation: dhg-hop 760ms var(--dui-ease-out, ease-out);"],
  ['[data-i="location"] .shadow', "animation: dhg-shadow 760ms var(--dui-ease-out, ease-out);"],
  ['[data-i="battery"] .charge', "transform: none; transition-timing-function: steps(4, end);"],
  ['[data-i="folder"] .front', "transform: skewX(-16deg) scaleY(0.9);"],
  ['[data-i="favourite"] .star', "animation: dhg-star 620ms var(--dui-ease-out, ease-out);"],
  ['[data-i="idea"] .bulb', "fill-opacity: 0.25;"],
  ['[data-i="idea"] .ray', "transform: none; opacity: 1;"],
  ['[data-i="wifi"] .arc', "animation: dhg-arc 900ms ease-out both;"],
  ['[data-i="clock"] .min', "transform: rotate(360deg);"],
  ['[data-i="clock"] .hr', "transform: rotate(30deg);"],
  ['[data-i="phone"] .body', "animation: dhg-buzz 520ms linear;"],
  ['[data-i="phone"] .buzz', "animation: dhg-buzz-lines 520ms linear;"],
  ['[data-i="sound"] .wave', "animation: dhg-wave 800ms ease-out both;"],
];

const css = `
.dhg { overflow: visible; flex: none; }
.dhg * { transform-box: view-box; }
@keyframes dhg-drift { 0%, 100% { transform: none; } 35% { transform: translateX(-1.6px); } 70% { transform: translateX(1.2px); } }
@keyframes dhg-rain { 0% { transform: translateY(-2px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(2px); opacity: 0; } }
@keyframes dhg-fly { 0% { transform: none; opacity: 1; } 42% { transform: translate(7px, -7px) scale(0.7); opacity: 0; } 43% { transform: translate(-7px, 7px) scale(0.7); opacity: 0; } 100% { transform: none; opacity: 1; } }
@keyframes dhg-spin { to { transform: rotate(360deg); } }
@keyframes dhg-shutter { 0%, 100% { transform: none; } 35% { transform: scale(0.55); } }
@keyframes dhg-flash { 0% { opacity: 0; transform: scale(0.5); } 30% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.6); } }
@keyframes dhg-hop { 0%, 100% { transform: none; } 30% { transform: translateY(-4px); } 52% { transform: translateY(0); } 70% { transform: translateY(-1.6px); } 86% { transform: none; } }
@keyframes dhg-shadow { 0%, 100% { transform: none; opacity: 1; } 30% { transform: scaleX(0.5); opacity: 0.4; } 52% { transform: none; opacity: 1; } 70% { transform: scaleX(0.8); } }
@keyframes dhg-star { 0% { transform: none; } 60% { transform: rotate(80deg) scale(1.18); } 100% { transform: rotate(72deg); } }
@keyframes dhg-arc { 0% { opacity: 0.15; } 40%, 100% { opacity: 1; } }
@keyframes dhg-buzz { 0%, 100% { transform: none; } 12.5%, 62.5% { transform: rotate(-11deg); } 37.5%, 87.5% { transform: rotate(11deg); } }
@keyframes dhg-buzz-lines { 0%, 100% { opacity: 0; } 20%, 80% { opacity: 1; } }
@keyframes dhg-wave { 0% { opacity: 0; transform: translateX(-2px); } 50%, 100% { opacity: 1; transform: none; } }
.dhg .gear, .dhg .flap, .dhg .shackle, .dhg .front, .dhg .min, .dhg .hr, .dhg .ray {
  transition: transform var(--dui-duration-slow, 360ms) cubic-bezier(0.34, 1.3, 0.64, 1), opacity var(--dui-duration-base, 220ms); }
.dhg .gear { transform-origin: 12px 12px; }
.dhg .flap { transform-origin: 12px 6px; }
.dhg .front { transform-origin: 12px 19px; }
.dhg .min, .dhg .hr { transform-origin: 12px 12px; transition-duration: 900ms; transition-timing-function: var(--dui-ease-in-out, ease-in-out); }
.dhg .turn { transform-origin: 12px 12px; }
.dhg .lens, .dhg .flash { transform-origin: 12px 13.5px; }
.dhg .flash { opacity: 0; }
.dhg .shadow { transform-origin: 12px 22px; }
.dhg .charge { transform-origin: 4.5px 12px; transform: scaleX(0.3); transition: transform 640ms steps(4, end); }
.dhg .star { transform-origin: 12px 12.8px; }
.dhg .bulb { fill: currentColor; fill-opacity: 0; transition: fill-opacity var(--dui-duration-slow, 360ms); }
.dhg .ray { transform-origin: 12px 9px; transform: scale(0.6); opacity: 0; }
.dhg .arc:nth-of-type(2) { animation-delay: 120ms !important; }
.dhg .arc:nth-of-type(3) { animation-delay: 240ms !important; }
.dhg .body { transform-origin: 12px 20px; }
.dhg .buzz { opacity: 0; }
.dhg .wave:last-of-type { animation-delay: 160ms !important; }
.dhg .drop:last-of-type { animation-delay: 220ms !important; }
@media (hover: hover) {
${RULES.map(([s, d]) => `  .dhg-host:hover .dhg${s} { ${d} }`).join("\n")}
}
${RULES.map(([s, d]) => `.dhg-host:is(:focus-visible, [data-play="true"]) .dhg${s} { ${d} }`).join("\n")}
@media (prefers-reduced-motion: reduce) {
  .dhg, .dhg * { transition: none !important; animation: none !important; }
}
`;

const PARTS: Record<HoverIconName, ReactNode> = {
  settings: (
    <g className="gear">
      <path d="M18.95 10.14L21.51 10.66L21.51 13.34L18.95 13.86L18.24 15.6L19.67 17.78L17.78 19.67L15.6 18.24L13.86 18.95L13.34 21.51L10.66 21.51L10.14 18.95L8.4 18.24L6.22 19.67L4.33 17.78L5.76 15.6L5.05 13.86L2.49 13.34L2.49 10.66L5.05 10.14L5.76 8.4L4.33 6.22L6.22 4.33L8.4 5.76L10.14 5.05L10.66 2.49L13.34 2.49L13.86 5.05L15.6 5.76L17.78 4.33L19.67 6.22L18.24 8.4z" />
      <circle cx="12" cy="12" r="3" />
    </g>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path className="flap" d="M3.8 6.5 12 12.4l8.2-5.9" />
    </>
  ),
  lock: (
    <>
      <path className="shackle" d="M8 11V7.5a4 4 0 0 1 8 0V11" />
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M12 15v2" />
    </>
  ),
  weather: (
    <>
      <path
        className="cloud"
        d="M7.5 17h10a4 4 0 0 0 .4-7.98A6 6 0 0 0 6.3 8.6 4.2 4.2 0 0 0 7.5 17z"
      />
      <path className="drop" d="M9.5 20v1.5" />
      <path className="drop" d="M14.5 20v1.5" />
    </>
  ),
  send: (
    <g className="plane">
      <path d="M20.5 3.5 10.6 13.4" />
      <path d="M20.5 3.5 14.2 20.5l-3.6-7.1-7.1-3.6z" />
    </g>
  ),
  refresh: (
    <g className="turn">
      <path d="M20 12a8 8 0 1 1-2.34-5.66" />
      <path d="M20 3.8v4.6h-4.6" />
    </g>
  ),
  camera: (
    <>
      <path d="M4 7.5h3L8.5 5h7L17 7.5h3a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z" />
      <circle className="lens" cx="12" cy="13.5" r="3.6" />
      <circle className="flash" cx="12" cy="13.5" r="1.8" fill="currentColor" stroke="none" />
    </>
  ),
  location: (
    <>
      <ellipse
        className="shadow"
        cx="12"
        cy="22"
        rx="3.2"
        ry="0.6"
        fill="currentColor"
        stroke="none"
        opacity="0.35"
      />
      <g className="pin">
        <path d="M12 20s6.5-5.4 6.5-10.5a6.5 6.5 0 0 0-13 0C5.5 14.6 12 20 12 20z" />
        <circle cx="12" cy="9.5" r="2.3" />
      </g>
    </>
  ),
  battery: (
    <>
      <rect x="2.5" y="7" width="16.5" height="10" rx="2.2" />
      <path d="M21.5 10.5v3" />
      <rect
        className="charge"
        x="4.5"
        y="9"
        width="12.5"
        height="6"
        rx="1"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  folder: (
    <>
      <path d="M3.5 19V6a1.5 1.5 0 0 1 1.5-1.5h4.2l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5V10" />
      <path className="front" d="M3.5 10.5h17V17.5a1.5 1.5 0 0 1-1.5 1.5H3.5z" />
    </>
  ),
  favourite: (
    <path
      className="star"
      d="M12 3.5L14.41 9.48L20.84 9.93L15.9 14.07L17.47 20.32L12 16.9L6.53 20.32L8.1 14.07L3.16 9.93L9.59 9.48z"
    />
  ),
  idea: (
    <>
      <path
        className="bulb"
        d="M12 4a5.5 5.5 0 0 0-3.3 9.9c.6.5 1 1.1 1 1.9v.7h4.6v-.7c0-.8.4-1.4 1-1.9A5.5 5.5 0 0 0 12 4z"
      />
      <path d="M10 19h4M10.8 21.5h2.4" />
      <path className="ray" d="M3.6 9.5h-1.4M21.8 9.5h-1.4M5.2 3.6l1 1M18.8 3.6l-1 1M12 1.2v-.9" />
    </>
  ),
  wifi: (
    <>
      <circle cx="12" cy="19" r="1" fill="currentColor" stroke="none" />
      <path className="arc" d="M8.8 15.6a4.5 4.5 0 0 1 6.4 0" />
      <path className="arc" d="M5.6 12.4a9 9 0 0 1 12.8 0" />
      <path className="arc" d="M2.5 9.2a13.5 13.5 0 0 1 19 0" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path className="min" d="M12 12V6.5" />
      <path className="hr" d="M12 12l3 2" />
    </>
  ),
  phone: (
    <>
      <g className="body">
        <rect x="7" y="2.5" width="10" height="19" rx="2.4" />
        <path d="M10.8 5.5h2.4M11.5 18.5h1" />
      </g>
      <path className="buzz" d="M3.5 9.5v5M20.5 9.5v5" />
    </>
  ),
  sound: (
    <>
      <path d="M4 9.5h3l4.5-4v13L7 14.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" />
      <path className="wave" d="M15 9.5a3.5 3.5 0 0 1 0 5" />
      <path className="wave" d="M17.8 7a7 7 0 0 1 0 10" />
    </>
  ),
};

export function HoverIcon({
  name,
  size = 24,
  className,
}: {
  name: HoverIconName;
  size?: number;
  className?: string;
}) {
  return (
    <>
      <style href="drapeui-icon-hover-grid" precedence="drapeui">
        {css}
      </style>
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className={`dhg ${className ?? ""}`}
        data-i={name}
      >
        {PARTS[name]}
      </svg>
    </>
  );
}
