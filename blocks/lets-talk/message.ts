import { PLACES, WISHES } from "./office";

export type Message = {
  name: string;
  place: string;
  size: string;
  town: string;
  wish: string;
  email: string;
};

export type Field = keyof Message;

export const EMPTY: Message = {
  name: "",
  place: PLACES[0],
  size: "",
  town: "",
  wish: WISHES[0].wish,
  email: "",
};

/** "1,200" and "1 200" are both 1200; anything that is not a number is NaN. */
export function readSize(text: string) {
  const plain = text.trim().replace(/[\s,](?=\d{3}(?!\d))/g, "");
  return /^\d+(\.\d+)?$/.test(plain) ? Number(plain) : Number.NaN;
}

/** Plain words for every gap that is not right yet, in the order of the sentence. */
export function check(message: Message): { field: Field; text: string }[] {
  const wrong: { field: Field; text: string }[] = [];
  const size = readSize(message.size);
  const email = message.email.trim();

  if (!message.name.trim()) wrong.push({ field: "name", text: "Tell us your name." });
  if (!message.size.trim()) wrong.push({ field: "size", text: "Add the size. A guess is fine." });
  else if (Number.isNaN(size))
    wrong.push({ field: "size", text: "Write the size as a number, like 120." });
  else if (size < 1 || size > 50_000)
    wrong.push({ field: "size", text: "The size should be between 1 and 50,000 m²." });
  if (!message.town.trim()) wrong.push({ field: "town", text: "Tell us the town or village." });
  if (!email) wrong.push({ field: "email", text: "Add your email, so we can answer." });
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email))
    wrong.push({
      field: "email",
      text: "The email needs an @ and an ending, like ana@post.example.",
    });
  return wrong;
}
