import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("accordion");

export default function Page() {
  return <TopicIndex topic="accordion" />;
}
