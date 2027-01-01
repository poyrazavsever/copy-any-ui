import s from "./dash-campaigns.module.css";

/** The advert as people see it. */
export function Creative({ id }: { id: string }) {
  if (id === "photo" || id === "film")
    return (
      <figure className={s.photo} data-kind={id}>
        {id === "photo" ? (
          // biome-ignore lint/performance/noImgElement: a plain picture travels with the block
          <img src="/blocks/dash-campaigns/road.webp" alt="A narrow road under green cliffs" />
        ) : (
          // biome-ignore lint/performance/noImgElement: a plain picture travels with the block
          <img src="/blocks/dash-campaigns/coast.webp" alt="A lighthouse on rocks at dusk" />
        )}
        <figcaption>
          {id === "photo" ? "Pack lunch. Take the long road." : "Home before the light goes on."}
        </figcaption>
      </figure>
    );
  if (id === "search")
    return (
      <div className={s.search}>
        <span>pannikin.example</span>
        <b>Bicycle bags that close with one hand</b>
        <p>Waterproof, sewn in Ghent, repaired for as long as you ride.</p>
      </div>
    );
  if (id === "letter")
    return (
      <div className={s.letter}>
        <p>Good morning,</p>
        <p>
          the new roll bag is ready, and it fits the racks we sold you ten years ago. We rode with
          it all winter. One of us dropped it in a canal.
        </p>
        <p>Femke, Pannikin</p>
      </div>
    );
  return (
    <div className={s.card}>
      <svg viewBox="0 0 160 200" aria-hidden="true">
        {/* A roll bag from the front, light from the left */}
        <path d="M18 52h124v124a14 14 0 0 1-14 14H32a14 14 0 0 1-14-14z" fill="#ff6250" />
        <path d="M112 52h30v124a14 14 0 0 1-14 14h-16z" fill="#e04636" />
        <rect x="10" y="22" width="140" height="36" rx="18" fill="#16204a" />
        <rect x="10" y="22" width="140" height="17" rx="8.5" fill="#33459c" />
        <path d="M44 20h12v104H44zM104 20h12v104h-12z" fill="#f7fafd" />
        <path d="M40 112h20v16H40zM100 112h20v16h-20z" fill="#16204a" />
      </svg>
      <p>
        Your bag is torn?
        <b>We sew it.</b>
      </p>
    </div>
  );
}
