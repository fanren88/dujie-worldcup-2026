"use client";

import { useWorldCupChat } from "@/components/world-cup-chat-context";
import { FormEvent } from "react";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";

const suggestions = [
  "今天有哪些比赛？给我三个看点",
  "分析巴西的出线形势",
  "现在的射手榜前五是谁？",
  "找出正在直播的比赛并总结赛况",
];

function toolLabel(type: string): string {
  const name = type.replace(/^tool-/, "");
  const labels: Record<string, string> = {
    searchWorldCup: "正在搜索球队、比赛和球员",
    schedule: "正在读取赛程",
    dailyBriefing: "正在生成每日数据简报",
    matchReport: "正在读取完整比赛报告",
    matchAnalysis: "正在读取赛前分析",
    teamOverview: "正在读取球队档案",
    player: "正在读取球员档案",
    rankings: "正在读取排名",
    qualificationAnalysis: "正在计算出线空间",
  };
  return labels[name] || `正在调用 ${name}`;
}

export function WorldCupChat() {
  const { messages, sendMessage, status, error, input, setInput, configured } =
    useWorldCupChat();
  const busy = status === "submitted" || status === "streaming";

  async function submit(text: string) {
    const value = text.trim();
    if (!value || busy || !configured) return;
    setInput("");
    await sendMessage({ text: value });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(input);
  }

  return (
    <section className="agent-console">
      <div className="agent-stream" aria-live="polite">
        {messages.length === 0 ? (
          <div className="agent-empty">
            <span className="agent-mark">AI</span>
            <h2>问比赛，也问为什么。</h2>
            <p>
              助手会自动搜索赛程、比赛、球队、球员和排名，再根据真实数据组织回答。
            </p>
            <div className="agent-suggestions">
              {suggestions.map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  disabled={!configured}
                  onClick={() => void submit(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <Message from={message.role} key={message.id} className="agent-message">
              <span className="agent-role">
                {message.role === "user" ? "你" : "世界杯助手"}
              </span>
              <MessageContent>
                {message.parts.map((part, index) => {
                  if (part.type === "text") {
                    return (
                      <MessageResponse key={`${message.id}-${index}`}>
                        {part.text}
                      </MessageResponse>
                    );
                  }
                  if (part.type.startsWith("tool-")) {
                    const state = "state" in part ? String(part.state) : "";
                    return (
                      <div className="agent-tool" key={`${message.id}-${index}`}>
                        <span>{toolLabel(part.type)}</span>
                        <strong>
                          {state.includes("output") ? "完成" : state.includes("error") ? "失败" : "处理中"}
                        </strong>
                      </div>
                    );
                  }
                  return null;
                })}
              </MessageContent>
            </Message>
          ))
        )}
        {status === "submitted" && (
          <div className="agent-thinking">正在选择数据工具…</div>
        )}
      </div>

      {!configured && (
        <div className="notice">
          AI 尚未配置。请在 <code>.env.local</code> 填写
          <code> AI_API_KEY</code>、<code>AI_BASE_URL</code> 和
          <code> AI_MODEL</code>。
        </div>
      )}
      {error && <div className="notice danger">{error.message || "AI 服务暂时不可用"}</div>}

      <form className="agent-composer" onSubmit={onSubmit}>
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void submit(input);
            }
          }}
          maxLength={2000}
          placeholder="例如：明天有哪些比赛？巴西这场怎么看？"
          disabled={!configured || busy}
          rows={3}
        />
        <div>
          <span>Enter 发送 · Shift + Enter 换行</span>
          <button className="button" disabled={!configured || busy || !input.trim()}>
            {busy ? "分析中" : "发送"}
          </button>
        </div>
      </form>
      <p className="agent-disclaimer">
        AI 可能出错，请以工具返回的数据和官方信息为准。竞彩内容仅供研究，不构成投注建议。
      </p>
    </section>
  );
}
