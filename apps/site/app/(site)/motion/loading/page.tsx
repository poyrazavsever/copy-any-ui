import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("loading");

export default function Page() {
  return <TopicIndex topic="loading" />;
}
