import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("icon");

export default function Page() {
  return <TopicIndex topic="icon" />;
}
