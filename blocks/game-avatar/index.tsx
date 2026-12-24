import { Baloo_2 } from "next/font/google";
import { Forest, Thicket } from "./forest";
import s from "./game-avatar.module.css";
import { Wardrobe } from "./wardrobe";

const round = Baloo_2({ subsets: ["latin"], variable: "--font-avatar" });

export default function GameAvatarPage() {
  return (
    <main className={`${s.root} ${round.variable}`}>
      <Wardrobe forest={<Forest />} thicket={<Thicket />} />
    </main>
  );
}
