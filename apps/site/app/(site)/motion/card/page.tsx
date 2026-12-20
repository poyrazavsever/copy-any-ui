import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("card");

export default function Page() {
  return <TopicIndex topic="card" />;
}
