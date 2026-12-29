import { type Cut, cutOf, type GarmentId } from "./cut";
import s from "./tailor-alterations.module.css";

/** Light comes from the upper left, so shade sits on the right of every form. */
const SHADE: Record<GarmentId, string> = {
  trousers:
    "M452 76C470 160 484 220 480 300L470 820H520V280L480 76ZM318 262C300 420 252 640 242 820H280L320 300ZM168 76V88H474V76Z",
  dress:
    "M424 52C410 130 420 190 440 230C436 320 416 340 414 392C430 480 474 640 484 820H570V500L500 200ZM300 400C300 560 270 700 262 830H318C326 700 322 540 316 400ZM170 392V404H470V392Z",
  jacket: "M440 100C446 300 420 500 440 760H500V80ZM264 50H376L320 432Z",
  shirt: "M470 100C470 300 440 500 440 780H540V80ZM332 160H342V780H332Z",
};

function Details({ id, cm }: { id: GarmentId; cm: number }) {
  if (id === "trousers")
    return (
      <>
        <path d="M168 76H472M320 40V272M320 206Q350 200 350 160V76" />
        <path d="M216 76Q210 130 146 152M424 76Q430 130 494 152M240 40V76M400 40V76" />
        <circle cx="336" cy="58" r="6" />
        <path className={s.fold} d="M222 230L200 640M418 230L438 640" />
      </>
    );
  if (id === "dress")
    return (
      <>
        <path d={`M${180 + cm * 14} 392Q320 404 ${460 - cm * 14} 392`} />
        <path className={s.fold} d="M264 416L226 790M376 416L414 790M320 440V770" />
        <path d="M258 384L262 300M382 384L378 300" />
      </>
    );
  if (id === "jacket")
    return (
      <>
        <path d="M320 432V700M268 56Q320 82 372 56" />
        <path
          className={s.cloth}
          d="M268 56L222 74L208 186L238 190L222 238L320 432ZM372 56L418 74L432 186L402 190L418 238L320 432Z"
        />
        <path d="M190 540H274V566H188M450 540H366V566H452M366 292L430 284" />
        <circle cx="332" cy="462" r="8" />
        <circle cx="332" cy="548" r="8" />
      </>
    );
  return (
    <>
      <path d="M308 136V768M332 136V768M366 270H442V346L404 364L366 346ZM366 288H442" />
      <path
        className={s.cloth}
        d="M256 76L320 136L276 186L238 88ZM384 76L320 136L364 186L402 88Z"
      />
      <path className={s.inside} d="M256 76Q320 58 384 76Q320 96 256 76Z" />
      {[186, 270, 354, 438, 522, 606, 690].map((y) => (
        <circle key={y} cx="320" cy={y} r="5" />
      ))}
    </>
  );
}

/** Cuff buttons sit beside the vent. They move up only when the cut reaches them. */
function CuffButtons({ cm }: { cm: number }) {
  const lowest = Math.min(598, 628 - cm * 12);
  return [lowest, lowest - 21, lowest - 42].map((y) => {
    const x = 542 + (y - 330) * 0.075;
    return (
      <g key={lowest - y}>
        <circle cx={x} cy={y} r="6.5" />
        <circle cx={640 - x} cy={y} r="6.5" />
      </g>
    );
  });
}

export function GarmentShape({
  id,
  cm,
  prefix,
  cut = cutOf(id, cm),
}: {
  id: GarmentId;
  cm: number;
  prefix: string;
  cut?: Cut;
}) {
  const clip = `${prefix}-${id}`;
  const sleeves = cut.sleeves.map((d) => <path key={d} className={s.cloth} d={d} />);
  return (
    <g className={s.garment}>
      <clipPath id={clip}>
        <path d={cut.body} />
      </clipPath>
      {id === "shirt" && sleeves}
      <path className={s.cloth} d={cut.body} />
      <g className={s.shade} clipPath={`url(#${clip})`}>
        <path d={SHADE[id]} />
      </g>
      <Details id={id} cm={cm} />
      <path d={cut.body} />
      {id === "jacket" && (
        <>
          {sleeves}
          <CuffButtons cm={cm} />
        </>
      )}
      {id === "shirt" && <path d="M610 288L516 332M30 288L124 332" />}
    </g>
  );
}
