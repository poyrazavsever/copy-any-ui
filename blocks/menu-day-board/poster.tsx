import type { Ref } from "react";
import { Bowl, Sign, STROKE } from "./shapes";
import { ADDRESS, type Day, ems, HOURS, money, PLACE, priceEms, TRACK } from "./week";

const W = 1080;
const PAD = 64;
const IN = W - PAD * 2;
const TOP = 296;
const LIST = 760;
const GONE = 76;

/** The same board as one picture, 1080 by 1350, the upright size that fills a chat. */
export function Poster({
  day,
  ref,
  className,
}: {
  day: Day;
  ref?: Ref<SVGSVGElement>;
  className?: string;
}) {
  const dishes = day.dishes.filter((d) => d.name.trim());
  const left = dishes.filter((d) => !d.gone).length;
  const rowH = Math.min(200, (LIST - (dishes.length - left) * GONE) / Math.max(1, left));
  let y = TOP;
  const title = day.name.toUpperCase();
  const soupPrice = money(day.soup.price);
  const soupSize = Math.min(76, 640 / (ems(day.soup.name) + priceEms(soupPrice)));
  const body = { fontFamily: "var(--font-body)", letterSpacing: `${TRACK}em` };

  return (
    <svg
      ref={ref}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${W} 1350`}
      width={W}
      height={1350}
      role="img"
      aria-label={`Picture of the ${day.name} menu`}
    >
      <rect width={W} height="1350" fill="var(--sec-bg)" />
      <rect width={W} height="236" fill="var(--sec-fg)" />
      <text
        x={PAD}
        y="142"
        fontSize={IN / (title.length * 0.84)}
        fill="var(--sec-bg)"
        textLength={IN}
        lengthAdjust="spacingAndGlyphs"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {title}
      </text>
      <text
        x={PAD}
        y="200"
        fontSize="27"
        fontWeight="500"
        fill="var(--sec-sky)"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {PLACE}, {ADDRESS}. Lunch {HOURS}. Ask us about allergens.
      </text>
      {left === 0 && (
        <text
          x={PAD}
          y={TOP + dishes.length * GONE + 130}
          fontSize="84"
          fontWeight="800"
          fill="var(--sec-fg)"
          style={body}
        >
          All gone for today.
        </text>
      )}
      {dishes.map((d) => {
        const at = y;
        const price = money(d.price);
        const wide = ems(d.name);
        const h = d.gone ? GONE : rowH;
        y += h;
        const size = d.gone ? 38 : Math.min(rowH * 0.46, IN / (wide + priceEms(price) + 3));
        const base = d.gone ? at + 51 : at + h / 2 + size * 0.2;
        return (
          <g key={d.id}>
            <rect x={PAD} y={at} width={IN} height="4" fill="var(--sec-fg)" />
            <text
              x={PAD}
              y={base}
              fontSize={size}
              fontWeight="800"
              fill="var(--sec-fg)"
              style={body}
            >
              {d.name}
            </text>
            {d.gone ? (
              <>
                <svg
                  x={PAD - 8}
                  y={base - 27}
                  width={wide * size + 16}
                  height="28"
                  viewBox="0 0 100 22"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d={STROKE} fill="var(--sec-accent)" />
                </svg>
                <text
                  x={W - PAD}
                  y={base - 2}
                  textAnchor="end"
                  fontSize="28"
                  fontWeight="600"
                  fill="var(--sec-accent)"
                  style={{ fontFamily: "var(--font-body)" }}
                >
                  Sold out
                </text>
              </>
            ) : (
              <>
                <text
                  x={PAD + (wide + 0.3) * size}
                  y={base}
                  fontSize={size}
                  fontWeight="800"
                  fill="var(--sec-accent)"
                  style={body}
                >
                  {price}
                </text>
                <text
                  x={PAD}
                  y={base + 42}
                  fontSize="27"
                  fill="var(--sec-muted)"
                  style={{ fontFamily: "var(--font-body)" }}
                >
                  {d.words}
                </text>
                {d.shapes.map((shape, i) => (
                  <Sign
                    // biome-ignore lint/suspicious/noArrayIndexKey: three fixed places, a sign may appear twice
                    key={i}
                    shape={shape}
                    size={size * 0.82}
                    x={W - PAD - size * 0.82 - (2 - i) * size * 0.92}
                    y={at + h / 2 - size * 0.41}
                  />
                ))}
              </>
            )}
          </g>
        );
      })}
      <rect x={PAD} y={y} width={IN} height={left ? 4 : 0} fill="var(--sec-fg)" />
      <rect y="1090" width={W} height="260" fill="var(--sec-sky)" />
      {day.soup.name.trim() ? (
        <>
          <svg x="740" y="1090" width="340" height="260" viewBox="0 0 340 260" aria-hidden="true">
            <Bowl colour={day.soup.colour} x={24} y={36} size={360} />
          </svg>
          <text
            x={PAD}
            y="1158"
            fontSize="32"
            fontWeight="600"
            fill="var(--sec-fg)"
            style={{ fontFamily: "var(--font-body)" }}
          >
            Soup of the day
          </text>
          <text
            x={PAD}
            y="1240"
            fontSize={soupSize}
            fontWeight="800"
            fill="var(--sec-fg)"
            style={body}
          >
            {day.soup.name}
          </text>
          <text
            x={PAD + (ems(day.soup.name) + 0.3) * soupSize}
            y="1240"
            fontSize={soupSize}
            fontWeight="800"
            fill="var(--sec-fg)"
            style={body}
          >
            {soupPrice}
          </text>
          <text
            x={PAD}
            y="1290"
            fontSize="27"
            fill="var(--sec-fg)"
            style={{ fontFamily: "var(--font-body)" }}
          >
            {day.soup.words}
          </text>
        </>
      ) : (
        <text x={PAD} y="1240" fontSize="60" fontWeight="800" fill="var(--sec-fg)" style={body}>
          No soup today
        </text>
      )}
    </svg>
  );
}
