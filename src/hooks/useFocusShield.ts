import { useCallback, useEffect, useRef, useState } from 'react';

interface FocusShieldState {
  shieldActive: boolean;
  isFullscreen: boolean;
  distractions: number;
  lastAlertMessage: string | null;
  enableShield: () => Promise<void>;
  disableShield: () => Promise<void>;
  toggleShield: () => Promise<void>;
  resetDistractions: () => void;
  dismissAlert: () => void;
}

export function useFocusShield(isTimerRunning: boolean): FocusShieldState {
  const [shieldActive, setShieldActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [distractions, setDistractions] = useState(0);
  const [lastAlertMessage, setLastAlertMessage] = useState<string | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const lastLeaveTimestampRef = useRef<number>(0);

  const releaseWakeLock = useCallback(async () => {
    try {
      if (wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    } catch {
      // ignore wake lock errors
    }
  }, []);

  const requestWakeLock = useCallback(async () => {
    try {
      const nav = navigator as unknown as {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      if (nav.wakeLock && !wakeLockRef.current) {
        wakeLockRef.current = await nav.wakeLock.request('screen');
      }
    } catch {
      // ignore unsupported or blocked wake lock
    }
  }, []);

  const enableShield = useCallback(async () => {
    setShieldActive(true);
    setLastAlertMessage(null);
    await requestWakeLock();
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Fullscreen may be blocked in embedded iframe; shield still monitors tab focus
    }
  }, [requestWakeLock]);

  const disableShield = useCallback(async () => {
    setShieldActive(false);
    await releaseWakeLock();
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore exit fullscreen errors
    }
  }, [releaseWakeLock]);

  const toggleShield = useCallback(async () => {
    if (shieldActive) {
      await disableShield();
    } else {
      await enableShield();
    }
  }, [shieldActive, disableShield, enableShield]);

  // Track fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Track tab/window switch interruptions when timer is running or shield is enabled
  useEffect(() => {
    if (!shieldActive && !isTimerRunning) return;

    const recordLeave = () => {
      const now = Date.now();
      if (now - lastLeaveTimestampRef.current < 1500) return;
      lastLeaveTimestampRef.current = now;
      setDistractions((c) => c + 1);
      setLastAlertMessage(
        'Focus Shield: Tab/window switch detected during active exam session. Stay locked on your paper!'
      );
    };

    const onVisibility = () => {
      if (document.hidden) recordLeave();
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [shieldActive, isTimerRunning]);

  useEffect(() => {
    return () => {
      void releaseWakeLock();
    };
  }, [releaseWakeLock]);

  return {
    shieldActive,
    isFullscreen,
    distractions,
    lastAlertMessage,
    enableShield,
    disableShield,
    toggleShield,
    resetDistractions: () => {
      setDistractions(0);
      setLastAlertMessage(null);
    },
    dismissAlert: () => setLastAlertMessage(null),
  };
}
