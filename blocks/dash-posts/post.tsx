import { Trash2, TriangleAlert } from "lucide-react";
import s from "./dash-posts.module.css";
import {
  altOf,
  CLOSE,
  channelOf,
  channels,
  clock,
  isQuiet,
  LONG_DAYS,
  nameOf,
  OPEN,
  type Post,
  pictures,
  tooNear,
  when,
} from "./data";

const times = Array.from({ length: (CLOSE - OPEN) * 2 }, (_, i) => OPEN + i / 2);

export function Editor({
  post,
  posts,
  onChange,
  onPlace,
  onDelete,
}: {
  post: Post;
  posts: Post[];
  onChange: (part: Partial<Post>) => void;
  onPlace: (day: number, time: number) => void;
  onDelete: () => void;
}) {
  const { limit } = channelOf(post.channel);
  const left = limit - post.text.length;
  const near = tooNear(post, posts);
  const missing = !post.text.trim()
    ? "Write something first."
    : left < 0
      ? "The text is too long for this channel."
      : post.channel === "photo" && !post.picture
        ? "A photo post needs a picture."
        : "";
  return (
    <section className={s.editor} aria-label="Open post">
      <div className={s.stage}>
        <Preview post={post} />
      </div>
      <div className={s.form}>
        <fieldset className={s.channels}>
          <legend className={s.hidden}>Channel</legend>
          {channels.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={post.channel === c.id}
              onClick={() =>
                onChange({
                  channel: c.id,
                  ready:
                    post.ready &&
                    post.text.length <= c.limit &&
                    !(c.id === "photo" && !post.picture),
                })
              }
            >
              {c.label}
            </button>
          ))}
        </fieldset>
        <label className={s.text}>
          <span className={s.hidden}>Text</span>
          <textarea
            rows={4}
            value={post.text}
            placeholder="What is new?"
            onChange={(e) => {
              const text = e.target.value;
              onChange({ text, ready: post.ready && Boolean(text.trim()) && text.length <= limit });
            }}
          />
          <output data-over={left < 0}>{left < 0 ? `${-left} too many` : `${left} left`}</output>
        </label>
        <fieldset className={s.pictures}>
          <legend className={s.hidden}>Picture</legend>
          {pictures.map((p) => (
            <button
              key={p.src}
              type="button"
              aria-pressed={post.picture === p.src}
              aria-label={p.alt}
              onClick={() => {
                const picture = post.picture === p.src ? null : p.src;
                onChange({
                  picture,
                  ready: post.ready && (Boolean(picture) || post.channel !== "photo"),
                });
              }}
            >
              {/* biome-ignore lint/performance/noImgElement: the block runs without next/image */}
              <img src={p.src} alt="" />
            </button>
          ))}
        </fieldset>
        <div className={s.time}>
          <select
            aria-label="Day"
            value={post.day}
            onChange={(e) => onPlace(Number(e.target.value), post.time)}
          >
            {LONG_DAYS.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
          <select
            aria-label="Hour"
            value={post.time}
            onChange={(e) => onPlace(post.day, Number(e.target.value))}
          >
            {times.map((t) => (
              <option key={t} value={t}>
                {clock(t)}
              </option>
            ))}
          </select>
          <button type="button" className={s.bin} aria-label="Delete this post" onClick={onDelete}>
            <Trash2 aria-hidden="true" />
          </button>
        </div>
        {(near.length > 0 || isQuiet(post.time)) && (
          <p className={s.warn}>
            <TriangleAlert aria-hidden="true" />
            {near.length > 0
              ? `"${nameOf(near[0])}" goes out at ${clock(near[0].time)}, less than an hour apart.`
              : "This is in the quiet hours."}
          </p>
        )}
        <button
          type="button"
          className={s.ready}
          aria-pressed={post.ready}
          disabled={Boolean(missing)}
          onClick={() => onChange({ ready: !post.ready })}
        >
          {missing || (post.ready ? `Ready for ${when(post)}` : "Mark as ready")}
        </button>
      </div>
    </section>
  );
}

function Preview({ post }: { post: Post }) {
  const [title, ...rest] = post.text.split("\n");
  const picture = post.picture && (
    // biome-ignore lint/performance/noImgElement: the block runs without next/image
    <img src={post.picture} alt={altOf(post.picture)} />
  );
  return (
    <article
      className={s.preview}
      data-channel={post.channel}
      aria-label="How it will look"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a long post scrolls inside the card
      tabIndex={0}
    >
      {post.channel === "letter" ? (
        <>
          <p className={s.from}>
            <b>Thistle Mill</b> to all customers
          </p>
          <h2>{title || "Subject"}</h2>
          {picture}
          <p>{rest.join("\n").trim()}</p>
        </>
      ) : (
        <>
          <p className={s.from}>
            <b>Thistle Mill</b> {when(post)}
          </p>
          {post.channel === "photo" && (picture || <div className={s.blank}>No picture yet</div>)}
          <p>{post.text || "No text yet"}</p>
          {post.channel === "short" && picture}
        </>
      )}
    </article>
  );
}
