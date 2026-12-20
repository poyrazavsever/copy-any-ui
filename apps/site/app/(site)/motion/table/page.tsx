import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("table");

export default function Page() {
  return <TopicIndex topic="table" />;
}
