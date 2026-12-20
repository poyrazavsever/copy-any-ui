import { Suspense } from "react";
import { TOPICS } from "../topics";
import { Review } from "./review";

export const metadata = { title: "Review the lab · drapeui" };

export default function ReviewPage() {
  // Only the words go to the client; each pattern itself loads in the frame.
  const topics = TOPICS.map(({ key, name, items }) => ({ key, name, items }));
  return (
    <Suspense>
      <Review topics={topics} />
    </Suspense>
  );
}
