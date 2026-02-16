import { useState, useEffect, useCallback } from 'react';

interface AutoRefreshOptions {
  interval?: number; // in milliseconds
  enabled?: boolean;
  onRefresh?: () => void | Promise<void>;
}

interface AutoRefreshResult {
  isEnabled: boolean;
  interval: number;
  toggleAutoRefresh: () => void;
  setRefreshInterval: (interval: number) => void;
  lastRefresh: Date | null;
  timeUntilNext: number;
}

export function useAutoRefresh(options: AutoRefreshOptions = {}): AutoRefreshResult {
  const { interval: defaultInterval = 30000, enabled: defaultEnabled = false, onRefresh } = options;

  const [isEnabled, setIsEnabled] = useState(defaultEnabled);
  const [interval, setIntervalState] = useState(defaultInterval);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [timeUntilNext, setTimeUntilNext] = useState(0);

  const toggleAutoRefresh = useCallback(() => {
    setIsEnabled(prev => !prev);
  }, []);

  const setRefreshInterval = useCallback((newInterval: number) => {
    setIntervalState(newInterval);
  }, []);

  const performRefresh = useCallback(async () => {
    try {
      await onRefresh?.();
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Auto-refresh failed:', error);
    }
  }, [onRefresh]);

  useEffect(() => {
    if (!isEnabled) return;

    const refresh = () => performRefresh();

    // Initial refresh
    refresh();

    // Set up interval
    const intervalId = window.setInterval(refresh, interval);

    // Update countdown
    const countdownId = setInterval(() => {
      if (lastRefresh) {
        const elapsed = Date.now() - lastRefresh.getTime();
        const remaining = Math.max(0, interval - elapsed);
        setTimeUntilNext(remaining);
      }
    }, 1000);

    return () => {
      clearInterval(intervalId);
      clearInterval(countdownId);
    };
  }, [isEnabled, interval, performRefresh]);

  return {
    isEnabled,
    interval,
    toggleAutoRefresh,
    setRefreshInterval,
    lastRefresh,
    timeUntilNext,
  };
}
