import { Anton, Archivo } from "next/font/google";
import { Rooms } from "./rooms";
import s from "./word-room.module.css";

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-room-display" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-room-body" });

export default function WordRoomPage() {
  return (
    <main className={`${s.root} ${anton.variable} ${archivo.variable}`}>
      <Rooms />
    </main>
  );
}
