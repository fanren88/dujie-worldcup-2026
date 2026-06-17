import { SiteShell } from "@/components/site-shell";
import { WorldCupChatProvider } from "@/components/world-cup-chat-context";
import { getAiConfiguration } from "@/lib/ai/provider";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { configured } = getAiConfiguration();
  return (
    <SiteShell>
      <WorldCupChatProvider configured={configured}>
        {children}
      </WorldCupChatProvider>
    </SiteShell>
  );
}
