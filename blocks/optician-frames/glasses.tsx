import { useId } from "react";
import { type Frame, hingeY, lensPath, widthOf } from "./frames";

/** The front of a frame, seen straight on, in millimetres around the middle of the bridge. */
export function Front({
  frame: f,
  fill,
  dark,
  glass = true,
}: {
  frame: Frame;
  fill: string;
  dark: string;
  glass?: boolean;
}) {
  const id = useId();
  const inner = `${lensPath(f, -1, false)}${lensPath(f, 1, false)}`;
  const outer = `${lensPath(f, -1, true)}${lensPath(f, 1, true)}`;
  const w = widthOf(f) / 2;
  const by = (f.height / 2) * f.bridgeAt;
  const bx = f.bridge / 2 + f.lens * 0.2;
  const rise = f.pads ? 5 : 3;
  const hy = hingeY(f);
  const hh = f.pads ? 1.7 : 3.1;
  const from = f.bridge / 2 + f.lens * 0.72;
  const padX = f.bridge / 2 - 2.4;
  return (
    <g>
      <defs>
        <clipPath id={`${id}rim`}>
          <path clipRule="evenodd" d={`M-120 -60H120V60H-120Z${inner}`} />
        </clipPath>
        <clipPath id={`${id}lens`}>
          <path d={inner} />
        </clipPath>
      </defs>
      {glass && (
        <g clipPath={`url(#${id}lens)`}>
          <path d={inner} fill="#2a1fe0" opacity="0.09" />
          {[-1, 1].map((side) => {
            const x = side * (f.bridge / 2 + f.lens / 2);
            return (
              <path
                key={side}
                d={`M${x + 2} -40H${x + 15}L${x - 9} 40H${x - 22}Z`}
                fill="#fff"
                opacity="0.75"
              />
            );
          })}
        </g>
      )}
      {f.pads && (
        <g fill="#fff" stroke={dark} strokeWidth="0.7">
          {[-1, 1].map((side) => (
            <ellipse
              key={side}
              cx={side * padX}
              cy={by + 11}
              rx="1.9"
              ry="4.6"
              transform={`rotate(${side * -16} ${side * padX} ${by + 11})`}
            />
          ))}
        </g>
      )}
      <g clipPath={`url(#${id}rim)`} fill={fill}>
        <path d={outer} />
        <path
          d={`M${-bx} ${by + rise * 0.6}Q0 ${by - rise} ${bx} ${by + rise * 0.6}`}
          fill="none"
          stroke={fill}
          strokeWidth={f.bar}
        />
        {f.double && (
          <path
            d={`M${-bx - 4} ${-f.height / 2 - 0.4}H${bx + 4}`}
            fill="none"
            stroke={fill}
            strokeWidth={f.bar}
          />
        )}
        {[-1, 1].map((side) => (
          <path
            key={side}
            d={`M${side * from} ${hy - hh}H${side * (w - 1.2)}Q${side * w} ${hy - hh} ${side * w} ${hy - hh + 1.2}V${hy + hh - 1.2}Q${side * w} ${hy + hh} ${side * (w - 1.2)} ${hy + hh}H${side * from}Z`}
          />
        ))}
        <path d={inner} fill="none" stroke={dark} strokeWidth={f.pads ? 0.7 : 1.5} />
      </g>
    </g>
  );
}
