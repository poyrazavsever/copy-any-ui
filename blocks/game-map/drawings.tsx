/* Small drawings of the island: stars, finds, the boss and the lock. All flat, all own. */

const STAR =
  "M12 1.8c.7 0 1.2.4 1.5 1l2.2 4.7 5.1.7c1.5.2 2 1.9 1 2.9l-3.8 3.6 1 5.1c.3 1.4-1.2 2.5-2.5 1.8L12 19.1l-4.5 2.5c-1.3.7-2.8-.4-2.5-1.8l1-5.1L2.2 11.1c-1-1-.5-2.7 1-2.9l5.1-.7 2.2-4.7c.3-.6.8-1 1.5-1Z";

/** One set of shapes for the whole page; everything else points here. */
export function Shapes() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <symbol id="map-star" viewBox="0 0 24 24">
        <path d={STAR} />
      </symbol>
      <symbol id="map-boss" viewBox="0 0 24 24">
        <path
          d="M3 5.5 10 9.6M21 5.5l-7 4.1"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="7.3" cy="12" r="2.1" fill="currentColor" />
        <circle cx="16.7" cy="12" r="2.1" fill="currentColor" />
        <path
          d="M6.5 19.5c2-2.6 9-2.6 11 0"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </symbol>
      <symbol id="map-cloud" viewBox="0 0 24 24">
        <path
          d="M6.5 19a4.7 4.7 0 0 1-.7-9.35A6.5 6.5 0 0 1 18.3 8.9 5.1 5.1 0 0 1 17.5 19Z"
          fill="currentColor"
        />
      </symbol>
      <symbol id="map-find-0" viewBox="0 0 32 32">
        <path
          d="M16 27c-2 0-3-1-3.5-2.5C7 22 3.5 17 4 12.5 4.5 7.5 9.5 4 16 4s11.5 3.5 12 8.5c.5 4.5-3 9.5-8.5 12C19 26 18 27 16 27Z"
          fill="#ff9d7a"
        />
        <path
          d="M16 24V7M12.5 23 8.5 9M19.5 23l4-14"
          stroke="#c9472a"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </symbol>
      <symbol id="map-find-1" viewBox="0 0 32 32">
        <path d="M12.5 16h7l1 10c.2 2-9.2 2-9 0Z" fill="#fff3dc" />
        <path d="M3.5 17C3.5 9 9 4 16 4s12.5 5 12.5 13c0 2-25 2-25 0Z" fill="#ec4a30" />
        <circle cx="11" cy="11.5" r="2.2" fill="#fff3dc" />
        <circle cx="19.5" cy="9" r="1.7" fill="#fff3dc" />
        <circle cx="23" cy="14" r="1.9" fill="#fff3dc" />
      </symbol>
      <symbol id="map-find-2" viewBox="0 0 32 32">
        <path d="m16 3 8 9-8 17-8-17Z" fill="#a47be6" />
        <path d="m16 3 8 9-8 3Z" fill="#cdb0ff" />
        <path d="m8 12 8 3v14Z" fill="#7d53c4" />
      </symbol>
      <symbol id="map-find-3" viewBox="0 0 32 32">
        <path
          d="M16 6c6 0 7.5 5 8 10 .3 3 2.5 4.5 2.5 6.5h-21c0-2 2.2-3.5 2.5-6.5.5-5 2-10 8-10Z"
          fill="#7fb4ee"
        />
        <path
          d="M11.5 11c-.8 2.5-.9 5-1.3 7.5"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="16" cy="25.5" r="2.7" fill="#3c78bd" />
        <circle cx="16" cy="4.8" r="2" fill="#3c78bd" />
      </symbol>
    </svg>
  );
}

export function Icon({ id, className }: { id: string; className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 24 24">
      <use href={`#map-${id}`} />
    </svg>
  );
}

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};
export function Face({ value }: { value: number }) {
  return (
    <svg viewBox="0 0 30 30" aria-hidden="true">
      {PIPS[value].map((p) => (
        <circle
          key={p}
          cx={7 + (p % 3) * 8}
          cy={7 + Math.floor(p / 3) * 8}
          r="2.9"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}
