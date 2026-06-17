"use client";

import { useState } from "react";

type Props = {
  src?: string;
  name?: string;
  number?: string | number;
  size?: number;
};

const PERSON_SILHOUETTE = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <circle cx="12" cy="8" r="4" />
    <path d="M12 14c-4 0-8 2-8 6v2h16v-2c0-4-4-6-8-6z" />
  </svg>
);

export function PlayerAvatar({ src, name, number, size = 36 }: Props) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    src ? "loading" : "error",
  );
  const fontSize = Math.max(11, Math.round(size * 0.32));

  if (!src || status === "error") {
    const hasNumber = number !== undefined && number !== null && number !== "";
    const hasName = name && name.length > 0;
    return (
      <span
        className="player-avatar player-avatar-fallback"
        style={{ width: size, height: size, fontSize: `${fontSize}px` }}
        aria-hidden
      >
        {hasNumber
          ? `#${number}`
          : hasName
            ? name.slice(0, 1)
            : <span className="player-avatar-silhouette">{PERSON_SILHOUETTE}</span>}
      </span>
    );
  }

  return (
    <span className="player-avatar-wrap" style={{ width: size, height: size }}>
      {status !== "loaded" && (
        <span className="player-avatar player-avatar-placeholder" aria-hidden />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name || ""}
        width={size}
        height={size}
        loading="lazy"
        className={`player-avatar player-avatar-img${status === "loaded" ? " is-loaded" : ""}`}
        referrerPolicy="no-referrer"
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
      />
    </span>
  );
}
