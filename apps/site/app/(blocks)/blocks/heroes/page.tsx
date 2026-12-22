import { redirect } from "next/navigation";

/** The hero blocks are listed in the gallery, next to the designs. */
export default function HeroesIndex() {
  redirect("/designs#heroes");
}
