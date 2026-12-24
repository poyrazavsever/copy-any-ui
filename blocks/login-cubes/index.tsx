import { Manrope } from "next/font/google";
import s from "./login-cubes.module.css";
import { SignIn } from "./sign-in";

const sans = Manrope({ subsets: ["latin"], variable: "--font-quarry" });

export default function LoginCubesPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <SignIn />
    </main>
  );
}
