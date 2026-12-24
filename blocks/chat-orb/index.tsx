import { Radio_Canada_Big } from "next/font/google";
import { Chat } from "./chat";
import s from "./chat-orb.module.css";

const face = Radio_Canada_Big({ subsets: ["latin"], variable: "--font-orb" });

export default function ChatOrbPage() {
  return (
    <main className={`${s.root} ${face.variable}`}>
      <Chat />
    </main>
  );
}
