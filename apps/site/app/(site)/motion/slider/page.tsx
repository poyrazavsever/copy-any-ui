import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("slider");

export default function Page() {
  return <TopicIndex topic="slider" />;
}
