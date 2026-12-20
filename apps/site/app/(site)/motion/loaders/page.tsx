import { topicMetadata } from "../meta";
import { TopicIndex } from "../topic-index";

export const metadata = topicMetadata("loaders");

export default function Page() {
  return <TopicIndex topic="loaders" />;
}
