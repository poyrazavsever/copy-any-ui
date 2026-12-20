/** Topics whose demos open in a modal; see registry.ts. Kept apart so client code can import it. */
export const MODAL_TOPICS = new Set([
  "button",
  "text",
  "card",
  "hover",
  "loading",
  "background",
  "cursor",
  "styles",
  "scroll",
  "entrance",
  "transition",
  "loaders",
]);

/** Demos that need a window of their own: the modal shows their page in a frame. */
export const FRAMED_TOPICS = new Set(["scroll", "entrance", "transition"]);
