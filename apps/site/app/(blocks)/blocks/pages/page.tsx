import { redirect } from "next/navigation";

/** The landing pages are listed in the gallery. */
export default function PagesIndex() {
  redirect("/designs#pages");
}
