import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("infographic");

export default function Page() {
  return <TopicIndex topic="infographic" />;
}
