"use client";

import { useSyncExternalStore } from "react";
import { followTeam, getFollowedTeam, onFollowChange, unfollowTeam } from "@/lib/follow";

function subscribe(callback: () => void): () => void {
  return onFollowChange(callback);
}

function getSnapshot(): string | null {
  return getFollowedTeam();
}

function getServerSnapshot(): string | null {
  return null;
}

export function FollowButton({ teamId }: { teamId: string }) {
  const followed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const following = followed === teamId;

  function toggle() {
    if (following) {
      unfollowTeam();
    } else {
      followTeam(teamId);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`follow-button ${following ? "on" : ""}`}
      aria-pressed={following}
    >
      {following ? "✓ 已关注" : "+ 关注球队"}
    </button>
  );
}
