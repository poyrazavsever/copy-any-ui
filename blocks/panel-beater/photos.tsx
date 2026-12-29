"use client";

import { Camera, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./panel-beater.module.css";
import { DAMAGES, dayCount, estimate, PANELS, range } from "./prices";
import { useShop } from "./shop-context";

type Photo = { url: string; name: string };
const MOST = 4;

export function Photos() {
  const { marks } = useShop();
  const { low, high, days } = estimate(marks);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [problem, setProblem] = useState("");
  const [sentTo, setSentTo] = useState("");
  const done = useRef<HTMLHeadingElement>(null);
  const all = useRef(photos);
  all.current = photos;

  useEffect(
    () => () => {
      for (const photo of all.current) URL.revokeObjectURL(photo.url);
    },
    [],
  );

  useEffect(() => {
    if (sentTo) done.current?.focus();
  }, [sentTo]);

  const add = (files: FileList | null) => {
    const images = [...(files ?? [])].filter((file) => file.type.startsWith("image/"));
    const room = MOST - photos.length;
    setProblem(
      images.length > room
        ? `Four photos are enough, we kept the first ${MOST}.`
        : files?.length && !images.length
          ? "That was not a picture. JPG, PNG or HEIC, please."
          : "",
    );
    setPhotos([
      ...photos,
      ...images.slice(0, room).map((file) => ({ url: URL.createObjectURL(file), name: file.name })),
    ]);
  };

  const drop = (photo: Photo) => {
    URL.revokeObjectURL(photo.url);
    setPhotos(photos.filter((item) => item !== photo));
    setProblem("");
  };

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!photos.length) {
      setProblem("Add at least one photo, taken from two steps away.");
      return;
    }
    setSentTo(String(new FormData(event.currentTarget).get("name")).trim() || "you");
  };

  return (
    <section className={s.photos} id="photos" aria-labelledby="photos-title">
      <div className={s.photosText}>
        <h2 id="photos-title">Send photos, get a firm price</h2>
        <p>
          One from two steps away, one close up, one along the panel so we see the light bend. We
          answer by five on the next working day.
        </p>
        <div className={s.attached}>
          <h3>Goes along with your message</h3>
          {marks.length ? (
            <>
              <ul>
                {marks.map((mark) => (
                  <li key={mark.id}>
                    {PANELS[mark.id].name},{" "}
                    {DAMAGES.find((item) => item.id === mark.damage)?.label.toLowerCase()}
                  </li>
                ))}
              </ul>
              <p>
                {range(low, high)}, {dayCount(days)}
              </p>
            </>
          ) : (
            <p>
              Nothing marked. <a href="#top">Mark it on the car</a>
            </p>
          )}
        </div>
      </div>

      {sentTo ? (
        <div className={s.sent}>
          <h3 ref={done} tabIndex={-1}>
            Got it, {sentTo}.
          </h3>
          <p>
            {photos.length} {photos.length === 1 ? "photo is" : "photos are"} on the bench. You hear
            from us by five on the next working day.
          </p>
          <button type="button" className={s.outline} onClick={() => setSentTo("")}>
            Change something
          </button>
        </div>
      ) : (
        <form onSubmit={send}>
          <label
            className={s.dropzone}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              add(event.dataTransfer.files);
            }}
          >
            <input
              className={s.hidden}
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => {
                add(event.target.files);
                event.target.value = "";
              }}
            />
            <Camera size={32} strokeWidth={1.5} aria-hidden />
            <b>Choose up to four photos</b>
            <span>or drop them here</span>
          </label>
          {photos.length > 0 && (
            <ul className={s.thumbs}>
              {photos.map((photo) => (
                <li key={photo.url}>
                  {/* biome-ignore lint/performance/noImgElement: a local preview of the visitor's file */}
                  <img src={photo.url} alt={photo.name} />
                  <button
                    type="button"
                    onClick={() => drop(photo)}
                    aria-label={`Remove ${photo.name}`}
                  >
                    <X size={18} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className={s.problem} role="alert">
            {problem}
          </p>
          <div className={s.fields}>
            <label>
              Your name
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              Mobile number
              <input name="phone" type="tel" autoComplete="tel" required />
            </label>
          </div>
          <label className={s.tick}>
            <input type="checkbox" name="loan" />
            <span>I need the loan car</span>
          </label>
          <button type="submit" className={s.solid}>
            Send to the workshop
          </button>
        </form>
      )}
    </section>
  );
}

/** Phones only: the running total and the way to the form, until the form is on screen. */
export function Dock() {
  const { marks } = useShop();
  const { low, high } = estimate(marks);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const form = document.getElementById("photos");
    if (!form) return;
    const watch = new IntersectionObserver(([entry]) =>
      setAway(entry.isIntersecting || entry.boundingClientRect.top < 0),
    );
    watch.observe(form);
    return () => watch.disconnect();
  }, []);

  return (
    <div className={s.dock} data-away={away || undefined}>
      <a href="#photos" tabIndex={away ? -1 : undefined}>
        <span>Send photos</span>
        <b>{high ? range(low, high) : "No marks yet"}</b>
      </a>
    </div>
  );
}
