import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("transition");

export default function Page() {
  return <TopicIndex topic="transition" />;
}
