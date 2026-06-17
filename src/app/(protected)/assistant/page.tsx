import { WorldCupChat } from "@/components/world-cup-chat";
import { getAiConfiguration } from "@/lib/ai/provider";

export const dynamic = "force-dynamic";

export default function AssistantPage() {
  const config = getAiConfiguration();
  return (
    <>
      <header className="page-head agent-head">
        <div>
          <p className="eyebrow">DATA AGENT / TOOL CALLING</p>
          <h1>世界杯助手</h1>
          <p className="lede">
            不是另一个搜索框。它会组合赛程、比赛、球队、球员与排名数据回答问题。
          </p>
        </div>
        <div className={`agent-status ${config.configured ? "ready" : ""}`}>
          <span />
          {config.configured
            ? `${config.provider} · ${config.model}`
            : "等待模型配置"}
        </div>
      </header>
      <WorldCupChat />
    </>
  );
}
