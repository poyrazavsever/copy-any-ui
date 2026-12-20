import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("background");

export default function Page() {
  return <TopicIndex topic="background" />;
}
