import { redirect } from "next/navigation";

/** The sections are listed in the gallery, next to the designs. */
export default function SectionsIndex() {
  redirect("/designs#navigation");
}
