import { createHash } from "node:crypto";
import { AGENT_SKILLS } from "./site";
import type { AgentSkill } from "./types";

export const findSkill = (name: string) => AGENT_SKILLS.find((skill) => skill.name === name);

export const skillDigest = (skill: AgentSkill) =>
  `sha256:${createHash("sha256").update(skill.content, "utf8").digest("hex")}`;
