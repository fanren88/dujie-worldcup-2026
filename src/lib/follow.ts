const STORAGE_KEY = "haizei:followed-team";

export function getFollowedTeam(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function followTeam(teamId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, teamId);
    window.dispatchEvent(new CustomEvent("haizei:follow-changed"));
  } catch {
    // storage may be unavailable (private mode, etc.)
  }
}

export function unfollowTeam(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("haizei:follow-changed"));
  } catch {
    // ignore
  }
}

export function onFollowChange(handler: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = () => handler();
  window.addEventListener("haizei:follow-changed", listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener("haizei:follow-changed", listener);
    window.removeEventListener("storage", listener);
  };
}
