import { flagCode } from "@/lib/flags";

export function Flag({
  team,
  size = 18,
  className,
}: {
  team: string;
  size?: number;
  className?: string;
}) {
  const code = flagCode(team);
  if (!code) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/${code}.svg`}
      alt=""
      width={Math.round((size * 4) / 3)}
      height={size}
      className={`flag ${className || ""}`}
      loading="lazy"
    />
  );
}
