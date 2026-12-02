import { StyleSheet, View } from 'react-native';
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
  | 'close';

export interface GameIconProps {
  name: GameIconName;
  size?: number;
  color?: string;
}

/**
 * Pure React Native geometric icon primitive for UNARROW.
 * Renders identically across Web and Android Expo Go with zero external icon font dependencies.
 */
export function GameIcon({ name, size = 20, color }: GameIconProps) {
  const { theme } = useTheme();
  const strokeColor = color ?? theme.colors.textPrimary;
  const stroke = Math.max(2, Math.round(size * 0.11));

  switch (name) {
    case 'arrow-up':
    case 'arrow-down':
    case 'arrow-left':
    case 'arrow-right': {
      const rotationMap: Record<'arrow-up' | 'arrow-down' | 'arrow-left' | 'arrow-right', string> =
        {
          'arrow-right': '0deg',
          'arrow-down': '90deg',
          'arrow-left': '180deg',
          'arrow-up': '-90deg',
        };
      const head = Math.round(size * 0.42);
      const shaft = Math.round(size * 0.68);
      return (
        <View
          style={[
            styles.box,
            { width: size, height: size, transform: [{ rotate: rotationMap[name] }] },
          ]}
        >
          <View
            style={{
              width: shaft,
              height: stroke,
              backgroundColor: strokeColor,
              borderRadius: stroke / 2,
            }}
          />
          <View
            style={{
              position: 'absolute',
              right: Math.round(size * 0.14),
              width: head,
              height: head,
              borderTopWidth: stroke,
              borderRightWidth: stroke,
              borderColor: strokeColor,
              transform: [{ rotate: '45deg' }],
            }}
          />
        </View>
      );
    }

    case 'back': {
      const chev = Math.round(size * 0.45);
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: chev,
              height: chev,
              marginLeft: Math.round(size * 0.14),
              borderBottomWidth: stroke,
              borderLeftWidth: stroke,
              borderColor: strokeColor,
              transform: [{ rotate: '45deg' }],
            }}
          />
        </View>
      );
    }

    case 'play': {
      const half = Math.round(size * 0.36);
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: 0,
              height: 0,
              marginLeft: Math.round(size * 0.12),
              borderTopWidth: half,
              borderBottomWidth: half,
              borderLeftWidth: Math.round(size * 0.56),
              borderTopColor: 'transparent',
              borderBottomColor: 'transparent',
              borderLeftColor: strokeColor,
            }}
          />
        </View>
      );
    }

    case 'pause': {
      const barW = Math.max(3, Math.round(size * 0.18));
      const barH = Math.round(size * 0.6);
      const gap = Math.max(3, Math.round(size * 0.18));
      return (
        <View style={[styles.box, styles.row, { width: size, height: size, gap }]}>
          <View
            style={{ width: barW, height: barH, backgroundColor: strokeColor, borderRadius: 2 }}
          />
          <View
            style={{ width: barW, height: barH, backgroundColor: strokeColor, borderRadius: 2 }}
          />
        </View>
      );
    }

    case 'restart': {
      const ring = Math.round(size * 0.7);
      const head = Math.round(size * 0.28);
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: ring,
              height: ring,
              borderRadius: ring / 2,
              borderWidth: stroke,
              borderColor: strokeColor,
              borderTopColor: 'transparent',
            }}
          />
          <View
            style={{
              position: 'absolute',
              top: Math.round(size * 0.12),
              right: Math.round(size * 0.14),
              width: head,
              height: head,
              borderTopWidth: stroke,
              borderRightWidth: stroke,
              borderColor: strokeColor,
              transform: [{ rotate: '15deg' }],
            }}
          />
        </View>
      );
    }

    case 'settings': {
      const outer = Math.round(size * 0.72);
      const inner = Math.round(size * 0.28);
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: outer,
              height: outer,
              borderRadius: outer / 2,
              borderWidth: stroke,
              borderColor: strokeColor,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: inner,
                height: inner,
                borderRadius: inner / 2,
                backgroundColor: strokeColor,
              }}
            />
          </View>
        </View>
      );
    }

    case 'hint': {
      const bulb = Math.round(size * 0.56);
      const base = Math.round(size * 0.3);
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: bulb,
              height: bulb,
              borderRadius: bulb / 2,
              borderWidth: stroke,
              borderColor: strokeColor,
            }}
          />
          <View
            style={{
              width: base,
              height: stroke,
              marginTop: 2,
              backgroundColor: strokeColor,
              borderRadius: stroke / 2,
            }}
          />
        </View>
      );
    }

    case 'check': {
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.56),
              height: Math.round(size * 0.3),
              marginTop: -Math.round(size * 0.08),
              borderBottomWidth: stroke,
              borderLeftWidth: stroke,
              borderColor: strokeColor,
              transform: [{ rotate: '-45deg' }],
            }}
          />
        </View>
      );
    }

    case 'close': {
      const barLen = Math.round(size * 0.72);
      return (
        <View style={[styles.box, { width: size, height: size }]}>
          <View
            style={{
              position: 'absolute',
              width: barLen,
              height: stroke,
              backgroundColor: strokeColor,
              borderRadius: stroke / 2,
              transform: [{ rotate: '45deg' }],
            }}
          />
          <View
            style={{
              position: 'absolute',
              width: barLen,
              height: stroke,
              backgroundColor: strokeColor,
              borderRadius: stroke / 2,
              transform: [{ rotate: '-45deg' }],
            }}
          />
        </View>
      );
    }
  }
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
  },
});
