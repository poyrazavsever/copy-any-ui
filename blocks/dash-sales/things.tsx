export type ThingName = "bowl" | "lamp" | "jug" | "stool" | "throw" | "board" | "towel";

/** The seven things as plain shapes, light from the left. */
const drawings: Record<ThingName, React.ReactNode> = {
  bowl: (
    <>
      <path d="M6 21h36c0 11-7 18-18 18S6 32 6 21Z" fill="#7d93b8" />
      <path d="M30 21h12c0 11-7 18-18 18 5-3 6-10 6-18Z" fill="#5d749c" />
      <ellipse cx="24" cy="21" rx="18" ry="4.5" fill="#c9d4e6" />
    </>
  ),
  lamp: (
    <>
      <path d="M22.5 24h3v14h-3z" fill="#15223f" />
      <path d="M15 7h18l6 18H9z" fill="#f0b35a" />
      <path d="M27 7h6l6 18h-9z" fill="#d9953a" />
      <path d="M14 38h20a2 2 0 0 1 2 3H12a2 2 0 0 1 2-3Z" fill="#15223f" />
    </>
  ),
  jug: (
    <>
      <path
        d="M33 16h3a6 6 0 0 1 6 6v3a8 8 0 0 1-8 8"
        fill="none"
        stroke="#15223f"
        strokeWidth="3"
      />
      <path d="M10 9 8 6h26l-1 9 3 21a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5l3-21z" fill="#fff" />
      <path d="M27 6h7l-1 9 3 21a5 5 0 0 1-5 5h-5c3-9 3-24 1-35Z" fill="#d3dae6" />
      <path d="M8 6h26v3H10z" fill="#15223f" />
    </>
  ),
  stool: (
    <>
      <path d="m13 15-5 26h4l5-26zM35 15l5 26h-4l-5-26z" fill="#b98a58" />
      <path d="M13 29h22v3H13z" fill="#a37646" />
      <rect x="6" y="9" width="36" height="7" rx="3.5" fill="#dcb483" />
    </>
  ),
  throw: (
    <>
      <path d="M8 12h32v10H8z" fill="#3c5a8c" />
      <path d="M6 22h36v9H6z" fill="#5477ae" />
      <path d="M8 31h32v8H8z" fill="#3c5a8c" />
      <path d="M30 12h4v10h-4zM31 22h4v9h-4zM30 31h4v8h-4z" fill="#e6eaef" />
    </>
  ),
  board: (
    <>
      <path
        fillRule="evenodd"
        d="M21 4h6a3 3 0 0 1 3 3v8h3a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V19a4 4 0 0 1 4-4h3V7a3 3 0 0 1 3-3Zm3 3.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"
        fill="#c98f55"
      />
      <path d="M18 21v17M24 21v17M30 21v17" stroke="#b07a43" strokeWidth="1.500" />
    </>
  ),
  towel: (
    <>
      <path d="M12 6h24v36H12z" fill="#fff" />
      <path d="M28 6h8v36h-8z" fill="#dde3ec" />
      <path d="M12 30h24v2.500H12zM12 35h24v2.500H12z" fill="#d4351a" />
    </>
  ),
};

export function Thing({ name }: { name: ThingName }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      {drawings[name]}
    </svg>
  );
}
