/** Stencils for the boxes: one colour, with the small bridges a real stencil needs. */
const marks = {
  lathe: (
    <path d="M3 36h42v4H3zM7 41h5v4H7zM36 41h5v4h-5zM4 13h10v21H4zM35 18h9v16h-9zM16 23h3c2-6 6-6 8 0q2 4 6 1v9q-4-3-6 1c-2 6-6 6-8 0h-3z" />
  ),
  shade: (
    <path d="M22.500 3h3v7h-3zM16 12h16l2.300 7H13.700zM12.900 21.500h22.200L40 37H8zM21 39.500h6v4h-6z" />
  ),
  paper: (
    <path d="M6 8h36v8H6zM6 19h16v13H6zM25 19h17v3H25zM25 25h17v3H25zM25 31h17v3H25zM6 36h36v3H6z" />
  ),
  candle: <path d="M24 3c5 6 6 9 3 13h-6c-3-4-2-7 3-13zM18 19h12v18H18zM10 40h28v4H10z" />,
  cable: (
    <path d="M8 5h32v6H8zM8 37h32v6H8zM12 14h24v4H12zM12 20.500h24v3H12zM12 25.500h24v3H12zM12 31h24v3H12zM40 27c6 0 5 8 1 8v-3c1 0 1-2-1-2z" />
  ),
  sea: (
    <path d="M24 4a10 10 0 0 1 10 10H14A10 10 0 0 1 24 4zM3 20q7-6 14 0t14 0 14 0v5q-7 6-14 0t-14 0-14 0zM3 32q7-6 14 0t14 0 14 0v5q-7 6-14 0t-14 0-14 0z" />
  ),
  switch: (
    <path fillRule="evenodd" d="M10 4h28v40H10zM17 11v26h14V11zM19.500 13h9v11h-9zM22 27h4v7h-4z" />
  ),
  keys: (
    <path
      fillRule="evenodd"
      d="M14 5a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM22 21l4-4 18 18v7h-6v-4h-4v-4h-4zM10 26h5v17h-5zM17 33h4v3h-4zM17 39h4v4h-4z"
    />
  ),
  parcel: <path d="M5 13h16v11h6V13h16v29H5zM5 6h16v4H5zM27 6h16v4H27zM30 34h9v4h-9z" />,
  book: (
    <path d="M3 9c8-2 14-1 19 3v29c-5-4-11-5-19-3zM45 9c-8-2-14-1-19 3v29c5-4 11-5 19-3zM7 15v4c4-.6 7 0 11 2v-4c-4-2-7-2.500-11-2zM41 15v4c-4-.6-7 0-11 2v-4c4-2 7-2.500 11-2z" />
  ),
  window: (
    <path
      fillRule="evenodd"
      d="M4 5h40v9q-3.300 4-6.700 0-3.300 4-6.600 0-3.400 4-6.700 0-3.300 4-6.700 0-3.300 4-6.600 0Q7.300 18 4 14zM6 21h36v22H6zM10 25v14h11V25zM27 25v14h11V25z"
    />
  ),
  lamp: (
    <path d="M22.500 4C12 4.500 6 12 5 22h17.500zM25.500 4v18H43C42 12 36 4.500 25.500 4zM21 25h6v11h-6zM12 39h24v5H12z" />
  ),
};

export type MarkName = keyof typeof marks;

export function Mark({ name }: { name: MarkName }) {
  return (
    <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
      {marks[name]}
    </svg>
  );
}
