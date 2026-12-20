import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("text");

export default function Page() {
  return <TopicIndex topic="text" />;
}
