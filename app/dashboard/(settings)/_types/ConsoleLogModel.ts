export interface ConsoleLogEntry {
  id: number;
  timestampUtc: string;
  level:
    | 'Verbose'
    | 'Debug'
    | 'Information'
    | 'Warning'
    | 'Error'
    | 'Fatal'
    | string;
  message: string;
  rawLine: string;
  stream: 'stdout' | 'stderr' | string;
}

export type ConsoleStreamStatus =
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'polling'
  | 'disconnected';
