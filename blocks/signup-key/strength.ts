/** What the first guesses of every attacker are made of. */
const tired = [
  "password",
  "passwort",
  "letmein",
  "welcome",
  "iloveyou",
  "monkey",
  "dragon",
  "football",
  "baseball",
  "sunshine",
  "princess",
  "superman",
  "batman",
  "master",
  "shadow",
  "admin",
  "login",
  "secret",
  "changeme",
  "whatever",
  "trustno",
  "starwars",
  "summer",
  "winter",
  "spring",
  "autumn",
  "qwertyuiop",
  "asdfghjkl",
  "zxcvbnm",
  "qwertz",
  "azerty",
  "qwerty",
  "hello",
  "love",
  "pass",
];
const rows = ["abcdefghijklmnopqrstuvwxyz", "01234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

/** True for passwords that fall in the first minutes: known words, runs, one bit repeated. */
export function tried(password: string) {
  const p = password.toLowerCase().replace(/\s+/g, "");
  if (new Set(p).size < 5) return true;
  for (let n = 1; n <= p.length / 2; n++)
    if (p.length % n === 0 && p.slice(0, n).repeat(p.length / n) === p) return true;
  let rest = p.replace(/[@4]/g, "a").replace(/[$5]/g, "s").replace(/0/g, "o").replace(/[1!]/g, "i");
  const plain = tired.reduce((all, word) => all.replaceAll(word, " "), p);
  rest = tired.reduce((all, word) => all.replaceAll(word, " "), rest);
  const left = [plain, rest].map((text) => {
    let t = text;
    for (const row of [...rows, ...rows.map((r) => [...r].reverse().join(""))])
      for (let n = row.length; n >= 4; n--)
        for (let i = 0; i + n <= row.length; i++) t = t.replaceAll(row.slice(i, i + n), " ");
    return t.replace(/[^\p{L}]/gu, "").length;
  });
  return Math.min(...left) < 5;
}

/** True when a part of the name or the address is in it. */
export function personal(password: string, name: string, email: string) {
  const p = password.toLowerCase();
  return `${name} ${email.split("@")[0]}`
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .some((part) => part.length >= 3 && p.includes(part));
}

export const least = 12;

/**
 * Six cuts, one for each check. How deep a cut goes is fixed for the check, so the finished key
 * shows how good a password is and nothing about what is in it.
 */
export function cutsFor(password: string, name: string, email: string) {
  const n = [...password].length;
  const started = n >= 8;
  return [
    started,
    n >= least,
    started && !tried(password),
    started && !personal(password, name, email),
    n >= 16,
    n >= 20,
  ];
}
/** The lock opens without the last two: they make a good key better. */
export const needed = [true, true, true, true, false, false];

export function complaint(cuts: boolean[], password: string) {
  if (!password) return "Type a password and the key gets cut.";
  if (!cuts[1]) return `Too short. It takes at least ${least} characters.`;
  if (!cuts[2])
    return "That is one of the first guesses. Try four words that have nothing in common.";
  if (!cuts[3]) return "Leave out your name and your email address.";
  return "";
}
