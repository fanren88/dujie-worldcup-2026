"use client";

import { DefaultChatTransport } from "ai";
import { useChat } from "@ai-sdk/react";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type ChatContextValue = ReturnType<typeof useChat> & {
  configured: boolean;
  input: string;
  setInput: (value: string) => void;
};

const ChatContext = createContext<ChatContextValue | null>(null);

export function WorldCupChatProvider({
  children,
  configured,
}: {
  children: ReactNode;
  configured: boolean;
}) {
  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/ai/chat" }),
    [],
  );
  const chat = useChat({ transport });
  const [input, setInput] = useState("");

  const value = { ...chat, configured, input, setInput };
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useWorldCupChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error("useWorldCupChat must be used within WorldCupChatProvider");
  }
  return ctx;
}
