import type { CSSProperties, ReactNode } from "react";
import type { ArtName } from "./services";
import s from "./services-rows.module.css";

/** A stroke that draws itself. `at` is its place in the queue, `over` hides what lies behind it. */
function Line({ d, at, over, thin }: { d: string; at: number; over?: boolean; thin?: boolean }) {
  return (
    <>
      {over && <path className={s.cover} d={d} style={{ "--at": at } as CSSProperties} />}
      <path
        className={`${s.line} ${thin ? s.thin : ""}`}
        d={d}
        pathLength={1}
        style={{ "--at": at } as CSSProperties}
      />
    </>
  );
}

/** A solid shape that arrives once its outline is there. */
function Solid({ d, at }: { d: string; at: number }) {
  return <path className={s.solid} d={d} style={{ "--at": at } as CSSProperties} />;
}

const box = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;

const dot = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z`;

const drawings: Record<ArtName, ReactNode> = {
  // A page and the same page on a phone.
  wireframe: (
    <>
      <Line at={0} d={box(12, 20, 330, 244, 10)} />
      <Line at={1} d="M12 58H342" />
      <Line at={2} d="M34 39H78M222 39H250M264 39H292" />
      <Line at={3} d={box(34, 80, 146, 112, 4)} />
      <Line at={4} d="M34 192L180 80M34 80L180 192" thin />
      <Line at={4} d="M204 92H318M204 116H290" />
      <Line at={5} d="M34 216H180M34 238H132" />
      <Line at={5} d={box(290, 108, 130, 180, 16)} over />
      <Line at={6} d={box(308, 130, 94, 66, 4)} />
      <Line at={7} d="M308 196L402 130M308 130L402 196" thin />
      <Line at={7} d="M308 216H402M308 234H368" />
      <Solid at={8} d={box(308, 250, 94, 22, 4)} />
    </>
  ),
  // One letter between its guide lines.
  type: (
    <>
      <Line at={0} d="M12 52H428M12 248H428" thin />
      <Line at={1} d="M276 12V288M111 12V288" thin />
      <Line
        at={2}
        d="M276 78.3A98 98 0 1 0 276 221.7V248H320V52H276ZM209 96a54 54 0 1 1 0 108a54 54 0 1 1 0 -108z"
      />
      <Solid
        at={6}
        d="M276 78.3A98 98 0 1 0 276 221.7V248H320V52H276ZM209 96a54 54 0 1 1 0 108a54 54 0 1 1 0 -108z"
      />
      <Line at={7} d={box(270, 46, 12, 12, 0)} over />
      <Line at={7} d={box(314, 46, 12, 12, 0)} over />
      <Line at={8} d={box(314, 242, 12, 12, 0)} over />
      <Line at={8} d={box(270, 242, 12, 12, 0)} over />
    </>
  ),
  // Lines of code and the switch they describe.
  code: (
    <>
      <Line at={0} d={box(12, 20, 330, 244, 10)} />
      <Line at={1} d="M12 58H342" />
      <Line at={1} d="M34 39H112" />
      <Line at={2} d="M34 86H74M88 86H176" />
      <Line at={3} d="M58 112H132M146 112H232" />
      <Line at={4} d="M82 138H198" />
      <Line at={4} d="M82 164H150M164 164H210" />
      <Line at={5} d="M58 190H116" />
      <Line at={5} d="M34 216H92" />
      <Solid at={8} d="M104 206h10v20h-10z" />
      <Line at={5} d={box(236, 142, 190, 146, 14)} over />
      <Line at={6} d="M260 172H340M260 194H312" />
      <Line at={7} d={box(260, 218, 88, 44, 22)} />
      <Solid at={8} d={dot(326, 240, 15)} />
    </>
  ),
  // Somebody looks for the button, takes a detour and finds it.
  test: (
    <>
      <Line at={0} d={box(12, 20, 408, 268, 10)} />
      <Line at={1} d="M12 58H420" />
      <Line at={1} d="M34 39H78M330 39H396" />
      <Line at={2} d={box(34, 80, 108, 82, 4)} />
      <Line at={2} d={box(162, 80, 108, 82, 4)} />
      <Line at={3} d={box(290, 80, 108, 82, 4)} />
      <Line at={3} d={box(262, 220, 136, 44, 6)} />
      <Line
        at={4}
        d="M70 248C60 190 62 128 92 120C128 110 124 186 172 190C226 194 176 104 222 112C262 120 230 168 276 158C318 148 322 108 350 116C384 128 352 190 338 236"
      />
      <Solid at={4} d={dot(70, 248, 6)} />
      <Solid at={9} d="M334 232L376 249L357 256L349 275Z" />
    </>
  ),
  // The day of the launch and the month behind it.
  launch: (
    <>
      <Line at={0} d="M12 272H428" />
      <Line at={1} d="M124 272V282M222 272V282M320 272V282M418 272V282" />
      <Line at={2} d="M12 250C50 250 88 250 124 246" />
      <Line at={3} d="M124 272V28" />
      <Line at={4} d="M124 28H212L192 58L212 88H124" />
      <Solid at={6} d="M124 28H212L192 58L212 88H124Z" />
      <Line
        at={4}
        d="M124 246C176 240 178 168 222 160C262 153 276 172 320 138C352 112 380 92 412 88"
      />
      <Line at={7} d="M222 160V272M320 138V272" thin />
      <Solid at={7} d={dot(222, 160, 6)} />
      <Solid at={7} d={dot(320, 138, 6)} />
      <Solid at={8} d={dot(412, 88, 9)} />
    </>
  ),
};

export function Art({ name }: { name: ArtName }) {
  return (
    <svg className={s.art} viewBox="10 10 420 280" aria-hidden="true">
      {drawings[name]}
    </svg>
  );
}
