import { Gabarito } from "next/font/google";
import s from "./login-dodge.module.css";
import { SignIn } from "./sign-in";

const round = Gabarito({ subsets: ["latin"], variable: "--font-dodge" });

export default function LoginDodgePage() {
  return (
    <main className={`${s.root} ${round.variable}`}>
      <SignIn />
    </main>
  );
}
