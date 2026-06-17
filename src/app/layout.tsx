import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: {
    default: "渡劫世界杯 2026",
    template: "%s | 渡劫世界杯 2026",
  },
  description: "2026 美加墨世界杯赛程、球队、球员、排名与比赛数据。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
