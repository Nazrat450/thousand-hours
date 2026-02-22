import { useState, useEffect, useRef, useCallback } from 'react';

export function useTimer(initialElapsedSeconds = 0) {
  const [elapsedSeconds, setElapsedSeconds] = useState(initialElapsedSeconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback(() => {
    if (intervalRef.current) return;
    setRunning(true);
    intervalRef.current = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
  }, []);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    stop();
    setElapsedSeconds(0);
  }, [stop]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const durationMinutes = Math.round(elapsedSeconds / 60 * 10) / 10;

  return {
    elapsedSeconds,
    durationMinutes,
    running,
    start,
    stop,
    reset,
  };
}
