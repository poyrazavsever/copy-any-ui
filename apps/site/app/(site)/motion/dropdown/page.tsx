import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("dropdown");

export default function Page() {
  return <TopicIndex topic="dropdown" />;
}
