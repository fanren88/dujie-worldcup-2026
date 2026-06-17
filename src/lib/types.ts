export type JsonRecord = Record<string, unknown>;

export type Match = JsonRecord & {
  matchId: string;
  date: string;
  startTime?: string;
  time?: string;
  homeTeam: string;
  awayTeam: string;
  homeScore?: string;
  awayScore?: string;
  status?: string;
  statusId?: string;
  stage?: string;
  group?: string;
  hot?: string;
};

export type Team = JsonRecord & {
  group: string;
  teamName: string;
  teamId: string;
  position: number;
  pot: number;
  isHost: boolean;
};

export type ServiceResult<T> = {
  data: T;
  source: string;
  updatedAt: string;
  cached: boolean;
  dataStale: boolean;
};
