import { FABRICS, type Fabric } from "./data";
import s from "./upholsterer.module.css";

/** Repeat of each weave in drawing units: width, height. */
const TILE: Record<Fabric["weave"], [number, number]> = {
  stripe: [58, 58],
  ticking: [29, 29],
  band: [92, 92],
  gingham: [42, 42],
  pane: [78, 78],
  herringbone: [40, 10],
  wool: [48, 48],
  velvet: [24, 96],
};

/** How the cloth lies on each part of a chair. Tiles are centred on x = 500, the middle of the chair. */
const LIE = {
  flat: "",
  top: "scale(1 .45)",
  roll: "rotate(-45)",
  inner: "matrix(.5 -.6 0 1 0 0)",
  iso: "matrix(.86 .42 -.86 .42 0 0)",
};

export type Lie = keyof typeof LIE;

export const clothFill = (fabric: Fabric, lie: Lie = "flat") => `url(#uph-${fabric.id}-${lie})`;

const FLECKS = "M5 9h5M21 4h3M34 13h6M13 22h4M40 27h4M27 31h6M4 37h4M18 43h5M36 44h3M44 6h2";

function Weave({ fabric }: { fabric: Fabric }) {
  const { ink, ground, weave } = fabric;
  const [w, h] = TILE[weave];
  return (
    <>
      <rect width={w} height={h} fill={ground} />
      {weave === "stripe" && <path d="M18 0h22v58h-22zM8 0h3v58h-3zM47 0h3v58h-3z" fill={ink} />}
      {weave === "ticking" && <path d="M11 0h7v29h-7zM5 0h2v29h-2zM22 0h2v29h-2z" fill={ink} />}
      {weave === "band" && (
        <>
          <path d="M0 0h20v92h-20zM72 0h20v92h-20z" fill={ink} />
          <path d="M26 0h3v92h-3zM63 0h3v92h-3z" fill={fabric.pipe} />
        </>
      )}
      {weave === "gingham" && (
        <path d="M10.5 0h21v42h-21zM0 10.500h42v21h-42z" fill={ink} fillOpacity=".52" />
      )}
      {weave === "gingham" && <path d="M10.500 10.500h21v21h-21z" fill={ink} fillOpacity=".6" />}
      {weave === "pane" && (
        <>
          <path d="M37 0h4v78h-4zM0 37h78v4h-78z" fill={ink} fillOpacity=".85" />
          <path d="M30 0h2v78h-2zM0 30h78v2h-78z" fill="#c8324c" />
        </>
      )}
      {weave === "herringbone" && (
        <path
          d={[0, 10, 20, 30]
            .map(
              (y) => `M0 ${y}L20 ${y - 20}v5L0 ${y + 5}zM20 ${y - 15}L40 ${y + 5}v5L20 ${y - 10}z`,
            )
            .join("")}
          fill={ink}
        />
      )}
      {weave === "wool" && (
        <>
          <path d={FLECKS} stroke={ink} strokeWidth="1.500" strokeOpacity=".3" />
          <path d="M0 16h48M0 32h48M0 48h48" stroke="#000" strokeWidth="1" strokeOpacity=".07" />
          <path d="M0 8h48M0 24h48M0 40h48" stroke="#fff" strokeWidth="1" strokeOpacity=".09" />
        </>
      )}
      {weave === "velvet" && (
        <path d="M6 0v96M18 0v96" stroke={ink} strokeWidth="5" strokeOpacity=".07" />
      )}
    </>
  );
}

/** Every cloth as an SVG pattern, once per page. All chairs, swatches and strips point here. */
export function FabricDefs() {
  return (
    <svg width="0" height="0" className={s.defs} aria-hidden="true">
      <defs>
        {FABRICS.map((f) => {
          const [width, height] = TILE[f.weave];
          const x = 500 - width / 2;
          return (
            <pattern
              key={f.id}
              id={`uph-${f.id}-flat`}
              patternUnits="userSpaceOnUse"
              x={x}
              width={width}
              height={height}
            >
              <Weave fabric={f} />
            </pattern>
          );
        })}
        {FABRICS.flatMap((f) =>
          (["top", "roll", "inner", "iso"] as const).map((lie) => (
            <pattern
              key={`${f.id}-${lie}`}
              id={`uph-${f.id}-${lie}`}
              href={`#uph-${f.id}-flat`}
              patternTransform={LIE[lie]}
            />
          )),
        )}
      </defs>
    </svg>
  );
}

/** A flat piece of cloth. One drawing unit is one pixel. */
export function Cloth({ fabric, className }: { fabric: Fabric; className?: string }) {
  return (
    <svg className={className} aria-hidden="true" width="100%" height="100%">
      <rect width="100%" height="100%" fill={clothFill(fabric)} />
    </svg>
  );
}
