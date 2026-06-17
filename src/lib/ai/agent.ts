import { stepCountIs, ToolLoopAgent } from "ai";
import { WORLD_CUP_AGENT_INSTRUCTIONS } from "@/lib/ai/instructions";
import { getLanguageModel } from "@/lib/ai/provider";
import { worldCupTools } from "@/lib/ai/tools";

export function createWorldCupAgent() {
  return new ToolLoopAgent({
    id: "haizei-worldcup-agent",
    model: getLanguageModel(),
    instructions: WORLD_CUP_AGENT_INSTRUCTIONS,
    tools: worldCupTools,
    stopWhen: stepCountIs(8),
    temperature: 0.2,
    maxOutputTokens: 1800,
  });
}
