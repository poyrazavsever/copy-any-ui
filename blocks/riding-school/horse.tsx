import { LEGS, type LegName, type Pose } from "./gait";
import s from "./riding-school.module.css";

/** Every moving part carries data-part, so the hero can write a new pose without React. */
export function poseWriter(svg: SVGSVGElement) {
  const parts = new Map<string, Element[]>();
  for (const el of svg.querySelectorAll("[data-part]")) {
    const name = el.getAttribute("data-part") ?? "";
    parts.set(name, [...(parts.get(name) ?? []), el]);
  }
  const set = (part: string, name: string, value: string) => {
    for (const el of parts.get(part) ?? []) el.setAttribute(name, value);
  };
  return (pose: Pose) => {
    set("body", "transform", pose.body);
    set("neck", "transform", pose.neck);
    set("tail", "d", pose.tail);
    set("ribbonA", "d", pose.ribbonA);
    set("ribbonB", "d", pose.ribbonB);
    set("shadow", "rx", String(Math.round(190 * pose.shadow)));
    for (const leg of LEGS) {
      const shape = pose.legs[leg];
      set(`${leg}-upper`, "d", shape.upper);
      set(`${leg}-lower`, "d", shape.lower);
      set(`${leg}-sock`, "d", shape.sock);
      set(`${leg}-hoof`, "d", shape.hoof);
    }
  };
}

function Leg({ name, pose }: { name: LegName; pose: Pose }) {
  const shape = pose.legs[name];
  const far = name.startsWith("far");
  return (
    <g>
      <path data-part={`${name}-hoof`} className={s.hoof} d={shape.hoof} />
      <path data-part={`${name}-lower`} className={far ? s.lowFar : s.low} d={shape.lower} />
      <path
        data-part={`${name}-sock`}
        className={name === "nearHind" || name === "farFore" ? s.sockOne : s.sockTwo}
        d={shape.sock}
      />
      <path data-part={`${name}-upper`} className={far ? s.coatFar : s.coat} d={shape.upper} />
    </g>
  );
}

/** Our own horse in a few flat shapes. Coat colours come from CSS variables. */
export function HorseShapes({ pose, tack = false }: { pose: Pose; tack?: boolean }) {
  return (
    <>
      <Leg name="farHind" pose={pose} />
      <Leg name="farFore" pose={pose} />
      <g data-part="body" transform={pose.body}>
        <path data-part="tail" className={s.hair} d={pose.tail} />
        <path
          className={s.coat}
          d="M398 167C374 170 352 183 320 185C288 187 262 170 226 167C190 165 160 176 149 198C138 220 138 250 150 276C170 306 204 302 236 300C280 306 336 334 394 330C432 326 458 302 462 268C465 240 452 214 440 196Z"
        />
        <path
          className={s.shade}
          d="M226 301C280 306 336 334 394 330C420 327 440 314 452 296C420 308 380 308 340 300C300 292 262 286 226 301Z"
        />
        <path
          className={s.patch}
          d="M252 173C284 187 318 187 350 177C372 168 388 168 400 168C414 200 404 226 410 252C404 284 372 288 352 318C324 318 298 308 276 304C262 280 276 262 262 240C246 220 240 196 252 173Z"
        />
        <g data-part="neck" transform={pose.neck}>
          <path
            className={s.coat}
            d="M384 172C424 146 456 98 502 60C520 62 532 82 527 112C508 136 498 172 482 214C474 246 462 276 438 292C404 292 380 240 384 172Z"
          />
          <g transform="translate(506 66) rotate(53)">
            <path className={s.coatFar} d="M10 -14C14 -32 10 -46 -2 -58C-12 -44 -14 -28 -6 -10Z" />
            <path
              className={s.coat}
              d="M-6 -6C8 -21 26 -25 44 -22C66 -18 90 -13 110 -14C124 -15 134 -8 136 3C137 12 131 18 125 19C121 27 108 28 101 21C92 17 82 20 70 29C60 43 38 51 20 44C4 38 -8 16 -6 -6Z"
            />
            <path
              className={s.muzzle}
              d="M108 -14C124 -15 134 -8 136 3C137 12 131 18 125 19C121 27 108 28 101 21C106 10 104 -2 108 -14Z"
            />
            <path
              className={s.blaze}
              d="M26 -23.4C32 -24 38 -23.4 44 -22C66 -18 90 -13 108 -14C100 -8 84 -8 66 -11C50 -13 36 -15 26 -23.4Z"
            />
            <path className={s.coat} d="M4 -12C2 -30 -6 -42 -20 -48C-25 -34 -22 -18 -12 -4Z" />
            <ellipse className={s.eye} cx="43" cy="-7" rx="5" ry="3.8" />
            <path className={s.nostril} d="M122 -6C127 -5 128 0 125 3C122 1 120 -2 122 -6Z" />
            {tack && (
              <g className={s.halter}>
                <path d="M88 -16L86 19" />
                <path d="M2 -17C10 4 16 22 20 43" />
                <path d="M87 2L14 20" />
              </g>
            )}
          </g>
          <path
            className={s.hair}
            d="M382 174C416 142 448 92 496 54C506 48 520 52 524 62C512 62 504 70 502 84C492 86 488 96 488 110C474 112 468 124 466 138C452 140 444 150 440 164C424 164 408 170 396 186Z"
          />
          <path className={s.hair} d="M500 56C518 50 534 62 546 86C530 84 514 78 504 70Z" />
        </g>
      </g>
      <Leg name="nearHind" pose={pose} />
      <Leg name="nearFore" pose={pose} />
      {tack && (
        <g data-part="body" transform={pose.body}>
          <Tack pose={pose} />
        </g>
      )}
    </>
  );
}

function Tack({ pose }: { pose: Pose }) {
  return (
    <>
      <path className={s.girth} d="M344 246L350 329L368 330L366 246Z" />
      <path
        className={s.pad}
        d="M286 183C312 188 346 185 384 169C392 192 394 222 388 250C360 262 318 262 292 250C284 228 282 204 286 183Z"
      />
      <path
        className={s.padEdge}
        d="M291 242C318 254 360 254 389 242L388 250C360 262 318 262 292 250Z"
      />
      <path
        className={s.saddle}
        d="M294 176C300 164 312 170 326 173C342 175 352 164 366 157C374 156 376 164 374 172C378 198 374 224 362 242C348 246 336 240 334 226C332 208 324 196 304 192C296 190 292 184 294 176Z"
      />
      <path className={s.stirrup} d="M350 200L350 236M341 254L345 236L355 236L359 254Z" />
      <g data-part="ribbon">
        <path data-part="ribbonB" className={s.ribbonDeep} d={pose.ribbonB} />
        <path data-part="ribbonA" className={s.ribbon} d={pose.ribbonA} />
        <path
          className={s.ribbon}
          d="M434 118C452 138 476 158 500 166L495 180C470 172 444 152 424 130Z"
        />
        <path className={s.ribbonDeep} d="M438 145L455 149L451 163L436 159Z" />
      </g>
    </>
  );
}
