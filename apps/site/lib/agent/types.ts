export interface AgentDocument {
  url: string;
  title: string;
  description: string;
  text: string;
  lang?: string;
  date?: string;
}

export interface AgentSkill {
  name: string;
  description: string;
  /** The whole SKILL.md, front matter included. */
  content: string;
}
