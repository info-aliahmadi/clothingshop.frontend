import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import {
  ConsoleLogEntry,
  ConsoleStreamStatus,
} from '../_types/ConsoleLogModel';

const RECORD_SEPARATOR = '\x1e';

export interface ConsoleStreamCallbacks {
  onSnapshot: (entries: ConsoleLogEntry[]) => void;
  onLogs: (entries: ConsoleLogEntry[]) => void;
  onCleared: () => void;
  onStatusChange: (status: ConsoleStreamStatus) => void;
}

export interface ConsoleStreamHandle {
  disconnect: () => void;
}

interface NegotiateResponse {
  connectionId?: string;
  connectionToken?: string;
}

export default class ConsoleLogService {
  config?: RequestInit;
  jwt: string;

  constructor(jwt: string) {
    this.jwt = jwt;
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  getConsoleLogs = async (
    afterId = 0,
    search = '',
    limit = 500,
  ): Promise<Result<ConsoleLogEntry[]>> => {
    const params = new URLSearchParams();
    if (afterId > 0) params.set('afterId', String(afterId));
    if (search.trim()) params.set('search', search.trim());
    params.set('limit', String(limit));

    return Fetch.Get<Result<ConsoleLogEntry[]>>(
      `${CONFIG.API_BASEPATH}/Setting/GetConsoleLogs?${params.toString()}`,
      this.config,
    );
  };

  clearConsoleLogs = async (): Promise<Result<boolean>> => {
    return Fetch.Post<Result<boolean>>(
      `${CONFIG.API_BASEPATH}/Setting/ClearConsoleLogs`,
      {},
      this.config,
    );
  };

  connectStream = (callbacks: ConsoleStreamCallbacks): ConsoleStreamHandle => {
    let disposed = false;
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let keepAliveTimer: ReturnType<typeof setInterval> | null = null;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let attempt = 0;
    let lastSeenId = 0;
    let snapshotLoaded = false;

    const trackLastId = (entries: ConsoleLogEntry[]) => {
      for (const entry of entries) {
        if (entry.id > lastSeenId) {
          lastSeenId = entry.id;
        }
      }
    };

    const clearTimers = () => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      if (keepAliveTimer) {
        clearInterval(keepAliveTimer);
        keepAliveTimer = null;
      }
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    const startFallbackPolling = async () => {
      if (disposed || pollTimer) return;
      callbacks.onStatusChange('polling');

      if (!snapshotLoaded) {
        try {
          const initial = await this.getConsoleLogs(0, '', 500);
          if (!disposed && initial?.succeeded && Array.isArray(initial.data)) {
            snapshotLoaded = true;
            trackLastId(initial.data);
            callbacks.onSnapshot(initial.data);
          }
        } catch {
          // retry on next interval
        }
      }

      if (disposed) return;

      pollTimer = setInterval(async () => {
        if (disposed) return;
        try {
          const res = await this.getConsoleLogs(lastSeenId, '', 250);
          if (disposed) return;
          if (res?.succeeded && Array.isArray(res.data)) {
            if (!snapshotLoaded) {
              snapshotLoaded = true;
              trackLastId(res.data);
              callbacks.onSnapshot(res.data);
            } else if (res.data.length > 0) {
              trackLastId(res.data);
              callbacks.onLogs(res.data);
            }
          }
        } catch {
          // transient network error during poll
        }
      }, 2000);
    };

    const scheduleReconnect = () => {
      if (disposed) return;
      attempt += 1;
      const delay = Math.min(1500 * Math.pow(1.5, Math.min(attempt, 5)), 10000);
      callbacks.onStatusChange(attempt > 1 ? 'polling' : 'reconnecting');

      if (attempt >= 2) {
        void startFallbackPolling();
      }

      reconnectTimer = setTimeout(() => {
        if (!disposed) {
          void openSignalR();
        }
      }, delay);
    };

    const openSignalR = async () => {
      if (disposed || !this.jwt || !CONFIG.API_BASEPATH) {
        if (!this.jwt) callbacks.onStatusChange('disconnected');
        return;
      }

      if (attempt === 0) {
        callbacks.onStatusChange('connecting');
      }

      try {
        const baseUrl = CONFIG.API_BASEPATH.replace(/\/+$/, '');
        const negotiateRes = await fetch(
          `${baseUrl}/hubs/logs/negotiate?negotiateVersion=1`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${this.jwt}`,
              'Content-Type': 'application/json',
            },
          },
        );

        if (!negotiateRes.ok) {
          throw new Error(`Negotiate failed: ${negotiateRes.status}`);
        }

        const negotiateData = (await negotiateRes.json()) as NegotiateResponse;
        if (disposed) return;

        const token =
          negotiateData.connectionToken || negotiateData.connectionId || '';
        const wsBase = baseUrl.replace(/^http:/i, 'ws:').replace(/^https:/i, 'wss:');
        const wsUrl = `${wsBase}/hubs/logs?id=${encodeURIComponent(
          token,
        )}&access_token=${encodeURIComponent(this.jwt)}`;

        let handshakeCompleted = false;
        const socket = new WebSocket(wsUrl);
        ws = socket;

        socket.onopen = () => {
          if (disposed) {
            socket.close();
            return;
          }
          socket.send(
            JSON.stringify({protocol: 'json', version: 1}) + RECORD_SEPARATOR,
          );
        };

        socket.onmessage = (event) => {
          if (disposed || typeof event.data !== 'string') return;

          const frames = event.data.split(RECORD_SEPARATOR).filter(Boolean);
          for (const frame of frames) {
            let parsed: any;
            try {
              parsed = JSON.parse(frame);
            } catch {
              continue;
            }

            if (!handshakeCompleted) {
              if (parsed?.error) {
                socket.close();
                return;
              }
              handshakeCompleted = true;
              attempt = 0;
              if (pollTimer) {
                clearInterval(pollTimer);
                pollTimer = null;
              }
              callbacks.onStatusChange('connected');

              if (keepAliveTimer) clearInterval(keepAliveTimer);
              keepAliveTimer = setInterval(() => {
                if (socket.readyState === WebSocket.OPEN) {
                  socket.send(JSON.stringify({type: 6}) + RECORD_SEPARATOR);
                }
              }, 15000);
              continue;
            }

            if (parsed.type === 1) {
              const target = parsed.target as string;
              const args = Array.isArray(parsed.arguments)
                ? parsed.arguments
                : [];

              if (target === 'ReceiveSnapshot' && Array.isArray(args[0])) {
                const entries = args[0] as ConsoleLogEntry[];
                snapshotLoaded = true;
                trackLastId(entries);
                callbacks.onSnapshot(entries);
              } else if (target === 'ReceiveLogs' && Array.isArray(args[0])) {
                const entries = args[0] as ConsoleLogEntry[];
                trackLastId(entries);
                callbacks.onLogs(entries);
              } else if (target === 'LogsCleared') {
                lastSeenId = 0;
                callbacks.onCleared();
              }
            } else if (parsed.type === 6) {
              if (socket.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({type: 6}) + RECORD_SEPARATOR);
              }
            } else if (parsed.type === 7) {
              socket.close();
            }
          }
        };

        socket.onerror = () => {
          // handled in onclose
        };

        socket.onclose = () => {
          if (keepAliveTimer) {
            clearInterval(keepAliveTimer);
            keepAliveTimer = null;
          }
          if (!disposed) {
            scheduleReconnect();
          }
        };
      } catch {
        scheduleReconnect();
      }
    };

    void openSignalR();

    return {
      disconnect: () => {
        disposed = true;
        clearTimers();
        if (ws) {
          try {
            ws.close();
          } catch {
            // ignore close errors
          }
          ws = null;
        }
      },
    };
  };
}
