import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { useTheme } from '../theme/ThemeProvider';

export type GameIconName =
  | 'arrow-up'
  | 'arrow-down'
  | 'arrow-left'
  | 'arrow-right'
  | 'back'
  | 'play'
  | 'pause'
  | 'restart'
  | 'settings'
  | 'hint'
  | 'check'
  | 'close'
  | 'sun'
  | 'moon'
  | 'volume-high'
  | 'volume-mute'
  | 'star'
  | 'star-outline'
  | 'lock';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

const ICON_MAP: Record<GameIconName, IoniconName> = {
  'arrow-up': 'arrow-up',
  'arrow-down': 'arrow-down',
  'arrow-left': 'arrow-back',
  'arrow-right': 'arrow-forward',
  back: 'chevron-back',
  play: 'play',
  pause: 'pause',
  restart: 'refresh',
  settings: 'settings-outline',
  hint: 'bulb-outline',
  check: 'checkmark',
  close: 'close',
  sun: 'sunny-outline',
  moon: 'moon-outline',
  'volume-high': 'volume-high-outline',
  'volume-mute': 'volume-mute-outline',
  star: 'star',
  'star-outline': 'star-outline',
  lock: 'lock-closed-outline',
};

export interface GameIconProps {
  name: GameIconName;
  size?: number;
  color?: string;
}

/**
 * Vector icon primitive backed by @expo/vector-icons (Ionicons),
 * compatible with Web and Android Expo Go.
 */
export function GameIcon({ name, size = 20, color }: GameIconProps) {
  const { theme } = useTheme();
  return <Ionicons name={ICON_MAP[name]} size={size} color={color ?? theme.colors.textPrimary} />;
}
