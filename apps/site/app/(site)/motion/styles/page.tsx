import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("styles");

export default function Page() {
  return <TopicIndex topic="styles" />;
}
