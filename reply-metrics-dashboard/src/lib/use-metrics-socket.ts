import { useEffect, useMemo, useState } from "react";

export type MetricsSnapshot = {
  repliesToday: number;
  meetingReady: number;
  positive: number;
  processing: number;
  categories: Record<string, number>;
  hourly: { hour: string; count: number }[];
  lastEventAt?: string;
};

const FALLBACK: MetricsSnapshot = {
  repliesToday: 18,
  meetingReady: 4,
  positive: 6,
  processing: 2,
  categories: {
    meeting_ready: 4,
    positive: 6,
    neutral: 5,
    ooo: 2,
    bounce: 1
  },
  hourly: [
    { hour: "08:00", count: 1 },
    { hour: "09:00", count: 2 },
    { hour: "10:00", count: 3 },
    { hour: "11:00", count: 4 },
    { hour: "12:00", count: 3 },
    { hour: "13:00", count: 2 },
    { hour: "14:00", count: 3 }
  ],
  lastEventAt: undefined
};

type Status = "connecting" | "open" | "closed" | "error";

export function useMetricsSocket() {
  const [data, setData] = useState<MetricsSnapshot>(FALLBACK);
  const [status, setStatus] = useState<Status>("connecting");

  const wsUrl = useMemo(() => process.env.NEXT_PUBLIC_METRICS_WS_URL, []);

  useEffect(() => {
    if (!wsUrl) {
      setStatus("closed");
      return;
    }

    let socket: WebSocket | null = null;
    let retryTimer: NodeJS.Timeout | null = null;
    let attempts = 0;

    const connect = () => {
      attempts += 1;
      setStatus("connecting");
      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        attempts = 0;
        setStatus("open");
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          setData((current) => normalizeMetrics(payload, current));
        } catch (err) {
          console.error("metrics parse error", err);
        }
      };

      socket.onerror = () => {
        setStatus("error");
      };

      socket.onclose = () => {
        setStatus("closed");
        const delay = Math.min(1000 * 2 ** attempts, 15000);
        retryTimer = setTimeout(connect, delay);
      };
    };

    connect();

    return () => {
      if (retryTimer) clearTimeout(retryTimer);
      socket?.close();
    };
  }, [wsUrl]);

  return { data, status };
}

function normalizeMetrics(payload: any, currentData?: MetricsSnapshot): MetricsSnapshot {
  // Accepts either full snapshot or single event with category + timestamp.
  const base = currentData || dataDefault();
  
  if (payload?.snapshot) {
    const snap = payload.snapshot;
    return {
      repliesToday: snap.repliesToday ?? base.repliesToday,
      meetingReady: snap.meetingReady ?? base.meetingReady,
      positive: snap.positive ?? base.positive,
      processing: snap.processing ?? base.processing,
      categories: snap.categories ?? base.categories,
      hourly: snap.hourly ?? base.hourly,
      lastEventAt: snap.lastEventAt ?? base.lastEventAt
    };
  }

  if (payload?.category) {
    const categories = { ...base.categories };
    categories[payload.category] = (categories[payload.category] ?? 0) + 1;
    return {
      ...base,
      repliesToday: base.repliesToday + 1,
      positive: payload.category === "positive" ? base.positive + 1 : base.positive,
      meetingReady:
        payload.category === "meeting_ready" ? base.meetingReady + 1 : base.meetingReady,
      categories,
      lastEventAt: payload.timestamp ?? base.lastEventAt ?? new Date().toISOString()
    };
  }

  return base;
}

function dataDefault(): MetricsSnapshot {
  return { ...FALLBACK };
}

