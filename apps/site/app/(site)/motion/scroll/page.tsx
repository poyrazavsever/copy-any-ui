import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("scroll");

export default function Page() {
  return <TopicIndex topic="scroll" />;
}
