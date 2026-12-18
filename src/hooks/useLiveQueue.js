import { useCallback, useEffect, useMemo, useState } from "react";
import { getNextTokenNumber, getTodayTokens } from "../services/tokenService";
import { subscribeToAllOrders } from "../services/realtimeService";

export function useLiveQueue() {
  const [tokens, setTokens] = useState([]);
  const [dailyNext, setDailyNext] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshQueue = useCallback(async () => {
    const [tokensResult, nextResult] = await Promise.allSettled([
      getTodayTokens(),
      getNextTokenNumber()
    ]);

    if (tokensResult.status === "fulfilled") {
      setTokens(tokensResult.value || []);
    }

    if (nextResult.status === "fulfilled") {
      setDailyNext(nextResult.value);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      if (active) await refreshQueue();
    }

    init();

    const unsubscribe = subscribeToAllOrders(() => {
      refreshQueue();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [refreshQueue]);

  const queue = useMemo(() => {
    const sorted = [...tokens]
      .filter((t) => t.token_number != null)
      .sort((a, b) => Number(a.token_number) - Number(b.token_number));

    const waiting = sorted.filter((t) => {
      const s = String(t.status || "").toUpperCase();
      return s === "PLACED" || s === "CONFIRMED" || s === "PENDING";
    });

    const preparing = sorted.filter(
      (t) => String(t.status || "").toUpperCase() === "PREPARING"
    );

    const ready = sorted.filter(
      (t) => String(t.status || "").toUpperCase() === "READY"
    );

    const completed = sorted.filter(
      (t) => String(t.status || "").toUpperCase() === "COMPLETED"
    );

    const maxTodayToken = sorted.reduce(
      (max, t) => Math.max(max, Number(t.token_number) || 0),
      0
    );

    const nextToken = Math.max(dailyNext ?? 1, maxTodayToken + 1);

    const getAheadCount = (myTokenNumber) => {
      if (myTokenNumber == null) return 0;
      const target = Number(myTokenNumber);
      return [...waiting, ...preparing].filter(
        (t) => Number(t.token_number) < target
      ).length;
    };

    return {
      allToday: sorted,
      waiting,
      preparing,
      ready,
      completed,
      activeCount: waiting.length + preparing.length + ready.length,
      nextToken,
      getAheadCount
    };
  }, [tokens, dailyNext]);

  return {
    ...queue,
    loading,
    refreshQueue
  };
}

