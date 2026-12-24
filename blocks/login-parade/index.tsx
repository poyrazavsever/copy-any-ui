import { Gabarito } from "next/font/google";
import { Gate } from "./gate";
import s from "./login-parade.module.css";

const face = Gabarito({ subsets: ["latin"], variable: "--font-parade" });

export default function LoginParadePage() {
  return (
    <main className={`${s.root} ${face.variable}`}>
      <Gate />
    </main>
  );
}
