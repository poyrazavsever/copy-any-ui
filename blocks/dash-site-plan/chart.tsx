import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import s from "./dash-site-plan.module.css";
import { fridayBefore, JOBS, MONTHS, mondayOf, WEEKS } from "./data";
import { placeLabels, STEP } from "./labels";
import { lengthOf, type Plan, type Span, type Spans } from "./plan";

type Props = {
  plan: Plan;
  spans: Spans;
  drawn: Spans;
  week: number;
  onWeek: (week: number) => void;
  selected: string;
  onSelect: (id: string) => void;
  critical: Set<string> | null;
  /** Ask for other weeks; the plan answers with what is possible. */
  onMove: (id: string, start: number) => void;
  onStretch: (id: string, end: number) => void;
  earliest: (id: string) => number;
  hold: (id: string, span: Span) => void;
  release: () => void;
};

const share = (weeks: number) => `${(weeks / WEEKS) * 100}%`;

export function Chart({
  plan,
  spans,
  drawn,
  week,
  onWeek,
  selected,
  onSelect,
  critical,
  onMove,
  onStretch,
  earliest,
  hold,
  release,
}: Props) {
  const area = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(950);
  const grip = useRef<{
    id: string;
    end: boolean;
    x: number;
    span: Span;
  } | null>(null);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setWidth(el.clientWidth));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const places = useMemo(() => placeLabels(spans, week, width), [spans, week, width]);

  const grab = (event: PointerEvent<HTMLElement>, id: string) => {
    onSelect(id);
    if (plan.done[id] || event.button) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.current = {
      id,
      end: !!(event.target as HTMLElement).closest("[data-end]"),
      x: event.clientX,
      span: spans[id],
    };
  };
  const drag = (event: PointerEvent<HTMLElement>) => {
    const g = grip.current;
    if (!g) return;
    const by = ((event.clientX - g.x) / width) * WEEKS;
    if (Math.abs(event.clientX - g.x) < 3) return;
    const long = g.span.end - g.span.start;
    if (g.end) {
      const end = Math.min(WEEKS, Math.max(g.span.start + 1, g.span.end + by));
      hold(g.id, { start: g.span.start, end });
      onStretch(g.id, Math.round(end));
    } else {
      const start = Math.min(WEEKS - long, Math.max(earliest(g.id), g.span.start + by));
      hold(g.id, { start, end: start + long });
      onMove(g.id, Math.round(start));
    }
  };
  const drop = () => {
    if (!grip.current) return;
    grip.current = null;
    release();
  };
  const keys = (event: KeyboardEvent, id: string) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!by || plan.done[id]) return;
    event.preventDefault();
    if (event.shiftKey) onStretch(id, spans[id].end + by);
    else onMove(id, spans[id].start + by);
  };

  return (
    <div className={s.chart}>
      <div className={s.axis}>
        {MONTHS.map((m) => (
          <span className={s.month} key={m.name} style={{ left: share(m.at) }} aria-hidden="true">
            {m.name}
          </span>
        ))}
        <input
          aria-label="Week to look at"
          aria-valuetext={week ? `End of week ${week}` : "Before the first week"}
          className={s.week}
          max={WEEKS}
          min={0}
          onChange={(e) => onWeek(Number(e.target.value))}
          type="range"
          value={week}
        />
      </div>
      <div className={s.rows} ref={area}>
        {MONTHS.map((m) => (
          <i aria-hidden="true" className={s.rule} key={m.name} style={{ left: share(m.at) }} />
        ))}
        {plan.rain.map((r) => (
          <i
            aria-hidden="true"
            className={s.wet}
            key={r}
            style={{ left: share(r), width: share(1) }}
          />
        ))}
        <i aria-hidden="true" className={s.line} style={{ left: share(week) }} />
        <svg
          aria-hidden="true"
          className={s.links}
          preserveAspectRatio="none"
          viewBox={`0 0 ${WEEKS} ${JOBS.length}`}
        >
          {JOBS.flatMap((job, row) =>
            job.waitsFor.map((id) => {
              const from = JOBS.findIndex((j) => j.id === id);
              const x = drawn[id].end + STEP;
              const to = drawn[job.id].start;
              return (
                <path
                  d={`M${drawn[id].end} ${from + 0.5}H${x}V${to > x ? `${row + 0.5}H${to}` : row + 0.2}`}
                  data-critical={critical?.has(id) && critical.has(job.id)}
                  key={`${id}-${job.id}`}
                />
              );
            }),
          )}
        </svg>
        {JOBS.map((job) => {
          const at = drawn[job.id];
          const { start, end } = spans[job.id];
          const done = !!plan.done[job.id];
          const length = lengthOf(plan, job.id);
          return (
            <div
              className={s.row}
              key={job.id}
              style={
                {
                  "--from": share(at.start),
                  "--to": share(at.end),
                } as CSSProperties
              }
            >
              <div
                aria-current={selected === job.id || undefined}
                aria-describedby="site-plan-help"
                aria-label={job.name}
                aria-readonly={done || undefined}
                aria-valuemax={WEEKS}
                aria-valuemin={1}
                aria-valuenow={start + 1}
                aria-valuetext={`${mondayOf(start)} to ${fridayBefore(end)}, ${length} ${length === 1 ? "week" : "weeks"} of work${done ? ", done" : ""}`}
                className={s.bar}
                data-critical={critical ? critical.has(job.id) : undefined}
                data-done={done || undefined}
                data-selected={selected === job.id || undefined}
                data-trade={job.trade}
                onFocus={() => onSelect(job.id)}
                onKeyDown={(e) => keys(e, job.id)}
                onPointerCancel={drop}
                onPointerDown={(e) => grab(e, job.id)}
                onPointerMove={drag}
                onPointerUp={drop}
                role="slider"
                tabIndex={0}
              >
                {!done && <span className={s.end} data-end="" />}
              </div>
              <span
                className={s.name}
                data-place={places[job.id]}
                data-trade={job.trade}
                data-critical={critical ? critical.has(job.id) : undefined}
              >
                {job.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
