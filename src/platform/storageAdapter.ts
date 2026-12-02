import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StorageAdapter } from '@/persistence/types';

/**
 * Platform storage adapter backed by AsyncStorage (works on Android Expo Go, iOS, and Web).
 */
export function createPlatformStorageAdapter(): StorageAdapter {
  return {
    getItem: (key) => AsyncStorage.getItem(key),
    setItem: (key, value) => AsyncStorage.setItem(key, value),
    removeItem: (key) => AsyncStorage.removeItem(key),
  };
}
