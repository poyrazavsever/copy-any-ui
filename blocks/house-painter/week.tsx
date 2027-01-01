import s from "./house-painter.module.css";

/** One wall, four days: the same stretch of plaster from left to right. */
export function Week() {
  return (
    <section className={s.week} id="week" aria-labelledby="week-title">
      <h2 id="week-title">One wall, Monday to Thursday</h2>
      <div className={s.wall}>
        <svg viewBox="0 0 1600 460" preserveAspectRatio="none" aria-hidden="true">
          <rect width="1600" height="460" fill="#e4e0d8" />
          <path d="M400 0H1600V460H400Z" fill="#efedea" />
          <path d="M800 0H1600V460H800Z" className={s.thin} />
          <path d="M1200 0H1600V460H1200Z" className={s.paint} />
          {/* Monday: cracks and old picture marks */}
          <rect x="70" y="92" width="120" height="156" fill="#f1eee8" />
          <path
            d="M250 0L268 70L244 128L282 204L262 268L300 340"
            fill="none"
            stroke="#8d867a"
            strokeWidth="4"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M268 70L330 96M282 204L340 190"
            fill="none"
            stroke="#8d867a"
            strokeWidth="2.500"
            vectorEffect="non-scaling-stroke"
          />
          {/* Tuesday: the same cracks, filled and sanded */}
          <path
            d="M640 0C668 40 662 80 648 120C676 160 690 210 672 262C690 300 712 330 704 356C676 350 662 310 646 272C650 220 640 180 620 134C634 90 634 40 622 0Z"
            fill="#fff"
          />
          <path d="M470 150C500 140 528 150 530 172C512 192 484 190 466 178Z" fill="#fff" />
          {/* Wednesday: first coat, strokes still to be seen */}
          <path
            d="M800 0H846V460H800ZM930 0H962V460H930ZM1050 0H1108V460H1050ZM1166 0H1186V460H1166Z"
            className={s.stroke}
          />
        </svg>
      </div>
      <ol>
        <li>
          <h3>Monday</h3>
          <p>Sheets down, furniture to the middle. Every crack opened, then filled.</p>
        </li>
        <li>
          <h3>Tuesday</h3>
          <p>Sanding, with the vacuum running. Bare patches get a primer.</p>
        </li>
        <li>
          <h3>Wednesday</h3>
          <p>First coat before lunch. It looks terrible. That is normal.</p>
        </li>
        <li>
          <h3>Thursday</h3>
          <p>Second coat, woodwork, pictures back on their hooks. Gone by four.</p>
        </li>
      </ol>
    </section>
  );
}
