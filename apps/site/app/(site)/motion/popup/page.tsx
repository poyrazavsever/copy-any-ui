import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("popup");

export default function Page() {
  return <TopicIndex topic="popup" />;
}
