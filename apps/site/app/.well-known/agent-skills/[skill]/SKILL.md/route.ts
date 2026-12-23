import { AGENT_SKILLS } from "@/lib/agent/site";
import { findSkill } from "@/lib/agent/skills";


export function generateStaticParams() {
  return AGENT_SKILLS.map((skill) => ({ skill: skill.name }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ skill: string }> }) {
  const skill = findSkill((await params).skill);
  if (!skill) return new Response("Not found\n", { status: 404 });

  return new Response(skill.content, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
