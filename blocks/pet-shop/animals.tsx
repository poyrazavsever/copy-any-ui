import type { AnimalId } from "./data";
import s from "./pet-shop.module.css";

/**
 * Five silhouettes in one 600 by 480 box, all facing left with their feet on y 470.
 * Parts that move carry data-leg / data-part, the walk in hero.tsx turns them.
 */
function Leg({ d, phase, at, far }: { d: string; phase: 1 | -1; at: string; far?: boolean }) {
  return (
    <path
      d={d}
      data-leg={phase}
      className={far ? s.legFar : s.leg}
      style={{ transformOrigin: at }}
    />
  );
}

function Dog() {
  return (
    <>
      <Leg far phase={-1} at="262px 290px" d="M262 280 L270 370 L262 450 L246 450" />
      <Leg far phase={1} at="452px 270px" d="M446 270 L432 350 L452 400 L440 450 L424 450" />
      <path
        data-part="tail"
        className={s.tail}
        style={{ transformOrigin: "492px 215px", strokeWidth: 26 }}
        d="M488 216 C530 204 556 166 556 112"
      />
      <path
        className={s.ink}
        d="M170 120 L262 104 C274 158 306 182 352 186 L446 184 C496 186 518 220 514 262 C510 304 484 326 448 318 C398 304 348 308 304 330 C250 354 204 334 188 284 C176 240 166 190 170 120Z"
      />
      <path
        className={s.ink}
        d="M210 48 C246 46 272 74 270 114 C268 150 240 168 202 168 L104 164 C82 162 72 148 74 130 C76 114 88 106 106 104 L142 96 C152 68 176 50 210 48Z"
      />
      <Leg phase={1} at="222px 290px" d="M222 270 L224 370 L218 450 L202 450" />
      <Leg phase={-1} at="482px 260px" d="M480 262 L470 344 L494 398 L484 450 L468 450" />
      <path
        className={s.ink}
        d="M430 230 C480 210 522 236 512 290 C506 330 490 352 470 356 C446 344 424 300 430 230Z"
      />
      <path
        className={s.tone}
        d="M214 62 C250 54 282 82 284 128 C286 164 258 178 240 154 C222 130 206 100 214 62Z"
      />
      <path className={s.collar} d="M178 192 C210 204 250 196 282 172" />
      <circle className={s.eye} cx="172" cy="94" r="7" />
    </>
  );
}

function Cat() {
  return (
    <>
      <Leg far phase={-1} at="246px 310px" d="M244 300 L256 380 L246 455 L232 455" />
      <Leg far phase={1} at="446px 300px" d="M440 300 L426 370 L446 412 L434 455 L420 455" />
      <path
        data-part="tail"
        className={s.tail}
        style={{ transformOrigin: "480px 250px", strokeWidth: 24 }}
        d="M476 256 C548 250 566 194 542 142 C526 106 540 74 570 76"
      />
      <path
        className={s.ink}
        d="M176 214 C250 206 300 226 358 218 C414 210 470 214 494 250 C512 284 500 330 462 336 C400 322 330 326 280 342 C228 354 188 330 178 284Z"
      />
      <path
        className={s.ink}
        d="M96 92 C98 82 108 80 116 86 L150 116 C162 114 174 114 184 116 L214 84 C222 78 232 82 232 92 L234 176 C234 226 200 252 160 252 C116 252 84 226 84 184Z"
      />
      <Leg phase={1} at="208px 310px" d="M208 290 L212 380 L204 455 L190 455" />
      <Leg phase={-1} at="474px 300px" d="M472 296 L462 364 L486 410 L474 455 L460 455" />
      <path
        className={s.ink}
        d="M430 260 C470 236 512 262 502 312 C496 344 482 366 466 370 C442 356 424 312 430 260Z"
      />
      <path className={s.tone} d="M202 122 L222 100 L224 146Z M112 102 L132 122 L112 142Z" />
      <circle className={s.eye} cx="128" cy="180" r="7" />
      <circle className={s.eye} cx="186" cy="180" r="7" />
    </>
  );
}

function Rabbit() {
  return (
    <>
      <circle className={s.white} cx="520" cy="396" r="36" />
      <g data-part="ears" style={{ transformOrigin: "226px 210px" }}>
        <path className={s.tone} d="M224 214 C226 130 262 48 304 34 C334 40 324 146 262 222Z" />
        <path className={s.ink} d="M184 212 C166 120 178 28 214 6 C250 22 258 130 236 218Z" />
      </g>
      <path
        className={s.ink}
        d="M226 300 C262 220 356 184 432 222 C510 262 540 344 516 412 C504 450 478 470 440 470 L262 470 C214 440 204 360 226 300Z"
      />
      <path
        className={s.ink}
        d="M190 192 C240 186 274 222 272 270 C270 322 232 344 182 340 C136 336 104 314 106 286 C108 250 140 198 190 192Z"
      />
      <path
        className={s.ink}
        d="M222 330 L290 330 L272 470 L216 470 C202 470 198 452 212 446 L226 440Z"
      />
      <path
        className={s.tone}
        d="M350 470 C332 470 330 446 350 442 L374 438 C330 372 376 300 440 312 C504 326 526 400 494 446 C484 462 468 470 446 470Z"
      />
      <circle className={s.eye} cx="172" cy="252" r="9" />
    </>
  );
}

function Budgie() {
  return (
    <>
      <path data-part="perch" className={s.perch} d="M300 420 V470 M236 470 H364 M150 412 H450" />
      <path className={s.tone} d="M392 300 L446 340 L566 456 C572 464 566 472 556 468 L420 400Z" />
      <path
        className={s.ink}
        d="M196 128 C196 66 240 30 292 32 C350 34 382 78 388 136 C394 210 420 268 456 322 L548 440 C554 450 546 458 536 452 L414 366 C388 402 330 416 286 396 C222 366 190 290 192 214Z"
      />
      <path
        data-part="wing"
        className={s.tone}
        style={{ transformOrigin: "312px 190px" }}
        d="M286 190 C330 158 384 196 404 262 C420 316 450 350 486 384 C410 380 330 350 300 290 C284 256 276 216 286 190Z"
      />
      <path className={s.white} d="M200 104 C176 108 166 132 180 162 C192 158 206 148 212 132Z" />
      <path className={s.feet} d="M282 394 V416 M322 398 V416" />
      <circle className={s.eye} cx="248" cy="104" r="8" />
    </>
  );
}

function Fish() {
  return (
    <>
      <g data-part="fin" style={{ transformOrigin: "410px 256px" }}>
        <path
          className={s.tone}
          d="M396 246 C440 180 500 128 566 120 C580 120 584 132 576 144 C548 190 540 224 548 256 C540 290 552 330 580 372 C586 386 578 396 564 392 C500 380 440 330 396 270Z"
        />
      </g>
      <path
        className={s.tone}
        d="M196 172 C216 104 290 74 356 88 C366 92 366 102 360 110 C350 138 356 166 378 206Z"
      />
      <path
        className={s.tone}
        d="M246 336 C250 376 280 404 316 410 C326 408 326 398 322 388 L316 332Z"
      />
      <path
        className={s.ink}
        d="M56 262 C52 254 56 246 64 240 C110 166 194 138 276 146 C350 154 402 200 428 256 C402 312 350 354 276 362 C194 368 110 342 64 278 C58 272 56 268 56 262Z"
      />
      <path className={s.gill} d="M186 184 C212 226 212 284 186 326" />
      <path className={s.tone} d="M232 262 C268 244 306 252 330 284 C310 308 262 312 236 292Z" />
      <circle className={s.eye} cx="128" cy="228" r="11" />
    </>
  );
}

const SHAPES: Record<AnimalId, () => React.JSX.Element> = {
  dog: Dog,
  cat: Cat,
  rabbit: Rabbit,
  budgie: Budgie,
  fish: Fish,
};

export function Silhouette({ id, className }: { id: AnimalId; className?: string }) {
  const Shape = SHAPES[id];
  return (
    <svg viewBox="0 0 600 480" className={className} aria-hidden="true" focusable="false">
      <Shape />
    </svg>
  );
}
