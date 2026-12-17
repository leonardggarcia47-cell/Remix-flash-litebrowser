import { useState, useEffect, useRef, useCallback } from 'react';

const STORAGE_KEY = 'flashlite_lambo_miner_state';
const DEFAULT_MINING_RATE = 1000; // 1,000 Lamborghinis per second

export interface MinerState {
  totalMined: number;
  isMining: boolean;
  miningRate: number;
  lastTimestamp: number;
  blocksMined: number;
}

export interface UseMinerStateReturn {
  totalMined: number;
  isMining: boolean;
  miningRate: number;
  sessionMined: number;
  blocksMined: number;
  offlineCatchup: number;
  toggleMining: () => void;
  setMining: (active: boolean) => void;
  resetMiner: () => void;
  boostHashRate: (amount: number) => void;
}

export function useMinerState(initialRate: number = DEFAULT_MINING_RATE): UseMinerStateReturn {
  // Load initial state from localStorage
  const [state, setState] = useState<MinerState>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed: MinerState = JSON.parse(saved);
          const rate = parsed.miningRate || initialRate;
          const now = Date.now();
          
          // If miner was active when last closed, catch up on elapsed offline time
          if (parsed.isMining && parsed.lastTimestamp) {
            const elapsedSeconds = Math.max(0, (now - parsed.lastTimestamp) / 1000);
            const offlineEarned = Math.floor(elapsedSeconds * rate);
            return {
              totalMined: (parsed.totalMined || 0) + offlineEarned,
              isMining: true,
              miningRate: rate,
              lastTimestamp: now,
              blocksMined: (parsed.blocksMined || 0) + Math.floor(offlineEarned / 500),
            };
          }
          
          return {
            totalMined: parsed.totalMined || 0,
            isMining: parsed.isMining !== undefined ? parsed.isMining : true,
            miningRate: rate,
            lastTimestamp: now,
            blocksMined: parsed.blocksMined || 0,
          };
        }
      }
    } catch (err) {
      console.warn('Failed to read miner state from localStorage:', err);
    }

    // Default start state: auto-active with 1,000 Lamborghinis/sec
    return {
      totalMined: 12500, // Initial balance
      isMining: true,
      miningRate: initialRate,
      lastTimestamp: Date.now(),
      blocksMined: 25,
    };
  });

  const [offlineCatchup, setOfflineCatchup] = useState<number>(0);
  const sessionStartMinedRef = useRef<number>(state.totalMined);
  const stateRef = useRef<MinerState>(state);
  stateRef.current = state;

  // Persist state to localStorage
  const persistState = useCallback((s: MinerState) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      }
    } catch (e) {
      console.warn('Failed to persist miner state to localStorage:', e);
    }
  }, []);

  // Check offline catchup on initial mount
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed: MinerState = JSON.parse(saved);
          if (parsed.isMining && parsed.lastTimestamp) {
            const elapsedSeconds = Math.max(0, (Date.now() - parsed.lastTimestamp) / 1000);
            const offlineGains = Math.floor(elapsedSeconds * (parsed.miningRate || initialRate));
            if (offlineGains > 0) {
              setOfflineCatchup(offlineGains);
            }
          }
        }
      }
    } catch { }
  }, [initialRate]);

  // High-precision smooth ticker loop
  useEffect(() => {
    if (!state.isMining) return;

    let lastTick = performance.now();
    let accumulatedTime = 0;
    let saveAccumulator = 0;

    const interval = setInterval(() => {
      const now = performance.now();
      const deltaSeconds = Math.min((now - lastTick) / 1000, 1.0); // Cap delta to prevent huge jumps
      lastTick = now;

      accumulatedTime += deltaSeconds;
      saveAccumulator += deltaSeconds;

      const increment = deltaSeconds * stateRef.current.miningRate;
      
      setState(prev => {
        const newTotal = prev.totalMined + increment;
        const newBlocks = prev.blocksMined + (increment >= 500 ? Math.floor(increment / 500) : 0);
        const updated: MinerState = {
          ...prev,
          totalMined: newTotal,
          lastTimestamp: Date.now(),
          blocksMined: newBlocks,
        };
        stateRef.current = updated;
        return updated;
      });

      // Save to localStorage every ~1.5 seconds
      if (saveAccumulator >= 1.5) {
        saveAccumulator = 0;
        persistState(stateRef.current);
      }
    }, 50); // 20 updates per second for ultra-smooth counter

    return () => {
      clearInterval(interval);
      persistState(stateRef.current);
    };
  }, [state.isMining, persistState]);

  // Save on page unload or visibility change
  useEffect(() => {
    const handleBeforeUnload = () => {
      const current = { ...stateRef.current, lastTimestamp: Date.now() };
      persistState(current);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const current = { ...stateRef.current, lastTimestamp: Date.now() };
        persistState(current);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [persistState]);

  // Toggle active / paused status
  const toggleMining = useCallback(() => {
    setState(prev => {
      const nextActive = !prev.isMining;
      const updated: MinerState = {
        ...prev,
        isMining: nextActive,
        lastTimestamp: Date.now(),
      };
      stateRef.current = updated;
      persistState(updated);
      return updated;
    });
  }, [persistState]);

  // Explicit set active
  const setMining = useCallback((active: boolean) => {
    setState(prev => {
      const updated: MinerState = {
        ...prev,
        isMining: active,
        lastTimestamp: Date.now(),
      };
      stateRef.current = updated;
      persistState(updated);
      return updated;
    });
  }, [persistState]);

  // Reset miner counter
  const resetMiner = useCallback(() => {
    const resetState: MinerState = {
      totalMined: 0,
      isMining: true,
      miningRate: initialRate,
      lastTimestamp: Date.now(),
      blocksMined: 0,
    };
    setState(resetState);
    stateRef.current = resetState;
    persistState(resetState);
  }, [initialRate, persistState]);

  // Boost hashrate
  const boostHashRate = useCallback((amount: number) => {
    setState(prev => {
      const updated: MinerState = {
        ...prev,
        miningRate: prev.miningRate + amount,
        lastTimestamp: Date.now(),
      };
      stateRef.current = updated;
      persistState(updated);
      return updated;
    });
  }, [persistState]);

  const sessionMined = Math.max(0, Math.floor(state.totalMined - sessionStartMinedRef.current));

  return {
    totalMined: Math.floor(state.totalMined),
    isMining: state.isMining,
    miningRate: state.miningRate,
    sessionMined,
    blocksMined: state.blocksMined,
    offlineCatchup,
    toggleMining,
    setMining,
    resetMiner,
    boostHashRate,
  };
}
