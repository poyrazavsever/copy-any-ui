import s from "./furniture.module.css";

/** A white-upholstered render; the fabric colour is multiplied in through a mask, so it can fade to any other. */
export function Chair({
  id,
  tone,
  alt = "",
  eager,
}: {
  id: string;
  tone: string;
  alt?: string;
  eager?: boolean;
}) {
  const src = `/blocks/furniture/${id}`;
  return (
    <span className={s.chair} data-tone={tone}>
      {/* biome-ignore lint/performance/noImgElement: local webp layers that must line up exactly */}
      <img
        className={s.cast}
        src={`${src}-shadow.webp`}
        alt=""
        width={680}
        height={520}
        loading={eager ? "eager" : "lazy"}
      />
      <span className={s.solid}>
        {/* biome-ignore lint/performance/noImgElement: local webp layers that must line up exactly */}
        <img
          src={`${src}.webp`}
          alt={alt}
          width={1360}
          height={1040}
          loading={eager ? "eager" : "lazy"}
        />
        <span className={s.tint} style={{ maskImage: `url(${src}-mask.webp)` }} />
      </span>
    </span>
  );
}
