import { useEffect, useState, useCallback } from "react";

export interface TimerState {
  time: number;
  isRunning: boolean;
  isCompleted: boolean;
}

export function useTimer(initialTime: number = 30) {
  const [time, setTime] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const start = useCallback(() => {
    setIsRunning(true);
    setIsCompleted(false);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback((newTime?: number) => {
    setTime(newTime || initialTime);
    setIsRunning(false);
    setIsCompleted(false);
  }, [initialTime]);

  const stop = useCallback(() => {
    setIsRunning(false);
    setIsCompleted(true);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && time > 0) {
      interval = setInterval(() => {
        setTime((prevTime) => {
          if (prevTime <= 1) {
            setIsRunning(false);
            setIsCompleted(true);
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRunning, time]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const getProgress = useCallback(() => {
    return ((initialTime - time) / initialTime) * 100;
  }, [time, initialTime]);

  return {
    time,
    isRunning,
    isCompleted,
    start,
    pause,
    reset,
    stop,
    formatTime: () => formatTime(time),
    progress: getProgress()
  };
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
