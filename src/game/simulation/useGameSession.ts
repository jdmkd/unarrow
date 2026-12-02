import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { LevelDefinition } from '@/game/core';
import { createSessionState, sessionReducer } from './sessionReducer';

export interface UseGameSessionOptions {
  readonly transitionLockMs?: number;
  readonly rejectedFlashMs?: number;
}

/**
 * React hook managing a playable level session with rapid-tap locking
 * and timed invalid-tap feedback cleanup.
 */
export function useGameSession(initialLevel: LevelDefinition, options: UseGameSessionOptions = {}) {
  const transitionLockMs = options.transitionLockMs ?? 120;
  const rejectedFlashMs = options.rejectedFlashMs ?? 280;

  const [session, dispatch] = useReducer(sessionReducer, initialLevel, createSessionState);
  const lockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rejectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
      if (rejectTimerRef.current) clearTimeout(rejectTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!session.isLocked) {
      return;
    }
    if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    lockTimerRef.current = setTimeout(() => {
      dispatch({ type: 'UNLOCK' });
    }, transitionLockMs);
  }, [session.isLocked, transitionLockMs]);

  useEffect(() => {
    if (!session.rejectedArrowId) {
      return;
    }
    if (rejectTimerRef.current) clearTimeout(rejectTimerRef.current);
    rejectTimerRef.current = setTimeout(() => {
      dispatch({ type: 'CLEAR_REJECTED' });
    }, rejectedFlashMs);
  }, [session.rejectedArrowId, rejectedFlashMs]);

  const tapArrow = useCallback(
    (arrowId: string) => {
      dispatch({
        type: 'TAP_ARROW',
        arrowId,
        lockOnSuccess: transitionLockMs > 0,
      });
    },
    [transitionLockMs],
  );

  const requestHint = useCallback(() => {
    dispatch({ type: 'REQUEST_HINT' });
  }, []);

  const restart = useCallback(() => {
    dispatch({ type: 'RESTART' });
  }, []);

  const loadLevel = useCallback((level: LevelDefinition) => {
    dispatch({ type: 'LOAD_LEVEL', level });
  }, []);

  return {
    session,
    tapArrow,
    requestHint,
    restart,
    loadLevel,
  };
}
