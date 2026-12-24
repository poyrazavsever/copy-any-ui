import type { ReactNode } from "react";
import { find, Hat, type Wear } from "./gear";
import { Form, Mirror } from "./shapes";

/* Heads. They all share one skull (centre 340, 300, crown at 340, 205), so every hat fits every head. */

export type Kind = "fox" | "badger" | "hare" | "owl" | "otter" | "hedgehog" | "mouse" | "bear";

export const fox = {
  coat: "#ea7a35",
  dark: "#5a2b26",
  cream: "#fdeed8",
  head: "M340 170C428 170 490 222 498 298C500 322 512 338 536 348C522 358 510 360 500 362C504 372 512 380 520 385C500 392 482 394 468 400C430 422 385 432 340 432C295 432 250 422 212 400C198 394 180 392 160 385C168 380 176 372 180 362C170 360 158 358 144 348C168 338 180 322 182 298C190 222 252 170 340 170Z",
  mask: "M144 348C186 352 220 338 252 326C288 314 318 326 340 352C362 326 392 314 428 326C460 338 494 352 536 348C522 358 510 360 500 362C504 372 512 380 520 385C500 392 482 394 468 400C430 422 385 432 340 432C295 432 250 422 212 400C198 394 180 392 160 385C168 380 176 372 180 362C170 360 158 358 144 348Z",
};

/** The left ear of the fox. */
export function FoxEar() {
  return (
    <>
      <Form
        d="M202 262C176 196 168 122 186 74C190 62 202 62 211 70C252 104 288 148 306 196C286 232 246 256 202 262Z"
        fill={fox.coat}
      />
      <path
        d="M178 132C174 108 178 90 186 74C190 62 202 62 211 70C228 84 243 100 256 116C240 114 232 122 222 118C208 116 192 122 178 132Z"
        fill={fox.dark}
      />
      <path
        d="M212 238C194 192 190 150 200 116C232 142 262 176 278 208C262 226 238 236 212 238Z"
        fill="#74332f"
      />
      <path
        d="M214 242C206 214 206 188 212 168C218 184 224 192 232 198C232 184 236 174 240 168C246 186 256 200 276 210C262 230 240 240 214 242Z"
        fill="#f7d3b0"
      />
    </>
  );
}

function Eye({ x, y = 312, r = 24 }: { x: number; y?: number; r?: number }) {
  return (
    <>
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.22} fill="url(#ga-iris)" />
      <ellipse cx={x - r * 0.28} cy={y - r * 0.46} rx={r * 0.36} ry={r * 0.42} fill="#fff" />
      <circle cx={x + r * 0.34} cy={y + r * 0.5} r={r * 0.17} fill="#fff" opacity="0.8" />
    </>
  );
}

function Face({
  y = 356,
  nose = "#33191c",
  smile = true,
}: {
  y?: number;
  nose?: string;
  smile?: boolean;
}) {
  return (
    <>
      <ellipse cx="236" cy="362" rx="32" ry="20" fill="url(#ga-blush)" />
      <ellipse cx="444" cy="362" rx="32" ry="20" fill="url(#ga-blush)" />
      <path
        d={`M322 ${y - 8}C328 ${y - 14} 352 ${y - 14} 358 ${y - 8}C362 ${y} 348 ${y + 12} 340 ${y + 12}C332 ${y + 12} 318 ${y} 322 ${y - 8}Z`}
        fill={nose}
      />
      <ellipse cx="333" cy={y - 6} rx="6" ry="3" fill="#fff" opacity="0.5" />
      {smile && (
        <path
          d={`M340 ${y + 12}V${y + 20}M312 ${y + 20}C318 ${y + 34} 336 ${y + 34} 340 ${y + 20}C344 ${y + 34} 362 ${y + 34} 368 ${y + 20}`}
          fill="none"
          stroke="#4a2224"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
    </>
  );
}

const round =
  "M340 172C430 172 494 226 500 304C504 384 432 432 340 432C248 432 176 384 180 304C186 226 250 172 340 172Z";

function RoundEars({
  fill,
  inner,
  r = 44,
  x = 216,
  y = 206,
}: {
  fill: string;
  inner: string;
  r?: number;
  x?: number;
  y?: number;
}) {
  const ear = (
    <>
      <Form
        d={`M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`}
        fill={fill}
      />
      <circle cx={x + 3} cy={y + 4} r={r * 0.6} fill={inner} />
    </>
  );
  return (
    <>
      {ear}
      <Mirror x={340}>{ear}</Mirror>
    </>
  );
}

function Hare() {
  const ear = (
    <g transform="rotate(-9 262 220)">
      <Form
        d="M236 240C210 160 208 40 238 6C246 -2 256 -2 264 6C296 44 300 160 284 232Z"
        fill="#b99a80"
      />
      <path d="M246 226C230 160 230 70 248 32C270 70 280 160 272 222Z" fill="#e9b9a6" />
    </g>
  );
  return (
    <>
      {ear}
      <Mirror x={340}>{ear}</Mirror>
      <Form d={round} fill="#c4a689" />
      <path
        d="M340 336C396 328 436 354 430 388C420 424 380 432 340 432C300 432 260 424 250 388C244 354 284 328 340 336Z"
        fill="#f8ead6"
      />
      <Eye x={262} />
      <Eye x={418} />
      <Face nose="#b8595a" />
      <path d="M332 382h16v15q-8 5 -16 0z" fill="#fff" />
    </>
  );
}

function Owl() {
  const disc = <circle cx="272" cy="312" r="70" fill="#f8e8cb" />;
  return (
    <>
      <Form
        d="M340 176C380 176 420 160 470 122C482 160 498 214 500 300C502 384 432 432 340 432C248 432 178 384 180 300C182 214 198 160 210 122C260 160 300 176 340 176Z"
        fill="#8a6a86"
      />
      <path
        d="M230 402q12 14 24 0q12 14 24 0M402 402q12 14 24 0q12 14 24 0"
        stroke="#5f4663"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      {disc}
      <Mirror x={340}>{disc}</Mirror>
      <Eye x={276} r={34} />
      <Eye x={404} r={34} />
      <Form
        d="M316 344C322 330 358 330 364 344C362 368 350 386 340 396C330 386 318 368 316 344Z"
        fill="#f1a53c"
      />
    </>
  );
}

function Head({ kind }: { kind: Kind }): ReactNode {
  if (kind === "fox")
    return (
      <>
        <FoxEar />
        <Mirror x={340}>
          <FoxEar />
        </Mirror>
        <Form d={fox.head} fill={fox.coat} />
        <path d={fox.mask} fill={fox.cream} />
        <Eye x={272} />
        <Eye x={408} />
        <Face />
      </>
    );
  if (kind === "badger")
    return (
      <>
        <RoundEars fill="#3b3a48" inner="#f1ece4" r={36} x={208} y={222} />
        <Form d={round} fill="#f3eee6" />
        <path
          d="M296 176C262 220 246 270 244 330C242 372 232 400 220 402C196 384 180 350 180 304C184 236 232 184 296 176Z"
          fill="#3b3a48"
        />
        <path
          d="M384 176C418 220 434 270 436 330C438 372 448 400 460 402C484 384 500 350 500 304C496 236 448 184 384 176Z"
          fill="#3b3a48"
        />
        <circle cx="272" cy="312" r="34" fill="#3b3a48" />
        <circle cx="408" cy="312" r="34" fill="#3b3a48" />
        <Eye x={272} />
        <Eye x={408} />
        <Face />
      </>
    );
  if (kind === "hare") return <Hare />;
  if (kind === "owl") return <Owl />;
  if (kind === "otter")
    return (
      <>
        <RoundEars fill="#7a4f3a" inner="#5a3529" r={27} x={198} y={250} />
        <Form d={round} fill="#8f6046" />
        <path
          d="M340 326C404 316 452 340 448 380C440 422 392 432 340 432C288 432 240 422 232 380C228 340 276 316 340 326Z"
          fill="#f4dfc2"
        />
        <Eye x={262} y={302} r={21} />
        <Eye x={418} y={302} r={21} />
        <Face y={350} />
        <path
          d="M262 376l-54 -8M264 390l-52 6M418 376l54 -8M416 390l52 6"
          stroke="#5a3529"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.6"
        />
      </>
    );
  if (kind === "hedgehog")
    return (
      <>
        <Form
          d="M340 140L374 158L400 138L426 168L460 158L472 196L506 200L504 238L534 256L520 290L542 320L516 344L524 380L490 390L480 420L340 432L200 420L190 390L156 380L164 344L138 320L160 290L146 256L176 238L174 200L208 196L220 158L254 168L280 138L306 158Z"
          fill="#6b4a44"
        />
        <Form
          d="M340 222C370 200 420 206 450 246C480 290 484 346 460 384C436 420 390 432 340 432C290 432 244 420 220 384C196 346 200 290 230 246C260 206 310 200 340 222Z"
          fill="#edc9a0"
        />
        <Eye x={276} />
        <Eye x={404} />
        <Face />
      </>
    );
  if (kind === "mouse")
    return (
      <>
        <RoundEars fill="#9aa3b5" inner="#f0b8b0" r={66} x={196} y={196} />
        <Form d={round} fill="#b0b8c8" />
        <path
          d="M340 340C388 332 424 356 418 388C410 422 376 432 340 432C304 432 270 422 262 388C256 356 292 332 340 340Z"
          fill="#f2efec"
        />
        <Eye x={264} r={22} />
        <Eye x={416} r={22} />
        <Face nose="#d86f78" />
      </>
    );
  return (
    <>
      <RoundEars fill="#6e4538" inner="#c48a68" r={46} x={214} y={204} />
      <Form d={round} fill="#8a5a46" />
      <path
        d="M340 326C388 326 414 352 410 382C404 412 372 420 340 420C308 420 276 412 270 382C266 352 292 326 340 326Z"
        fill="#e7c29b"
      />
      <Eye x={258} r={20} />
      <Eye x={422} r={20} />
      <Face />
    </>
  );
}

/** A keeper from the shoulders up: collar, head, hat. */
export function Portrait({
  kind,
  hat,
  coat,
  className,
}: {
  kind: Kind;
  hat?: Wear;
  coat: string;
  className?: string;
}) {
  return (
    <svg viewBox="100 -14 480 520" className={className} aria-hidden="true">
      <Form d="M206 520C208 452 262 416 340 416C418 416 472 452 474 520Z" fill={coat} />
      <ellipse cx="340" cy="430" rx="84" ry="20" fill="url(#ga-ao)" />
      <Head kind={kind} />
      {hat && (
        <g transform="translate(340 205)">
          <Hat id={hat.id} t={find("hat", hat.id).tones[hat.tone]} />
        </g>
      )}
    </svg>
  );
}
