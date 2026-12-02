import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Platform } from 'react-native';

export type AppRoute =
  | { readonly name: 'home' }
  | { readonly name: 'worlds'; readonly worldId?: string }
  | { readonly name: 'level'; readonly levelId: string }
  | {
      readonly name: 'levelComplete';
      readonly levelId: string;
      readonly stars: 1 | 2 | 3;
      readonly moveCount: number;
      readonly score: number;
      readonly xpEarned: number;
      readonly isFirstClear: boolean;
    }
  | { readonly name: 'settings' };

/**
 * Lightweight, type-safe stack navigation hook with Android hardware back support.
 */
export function useAppNavigation(initialRoute: AppRoute = { name: 'home' }) {
  const [stack, setStack] = useState<readonly AppRoute[]>([initialRoute]);
  const currentRoute = stack[stack.length - 1] ?? initialRoute;

  const navigate = useCallback((route: AppRoute) => {
    setStack((prev) => [...prev, route]);
  }, []);

  const replace = useCallback((route: AppRoute) => {
    setStack((prev) => [...prev.slice(0, -1), route]);
  }, []);

  const goBack = useCallback(() => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const resetTo = useCallback((route: AppRoute) => {
    setStack([route]);
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) {
        goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [stack.length, goBack]);

  return {
    route: currentRoute,
    canGoBack: stack.length > 1,
    navigate,
    replace,
    goBack,
    resetTo,
  };
}
