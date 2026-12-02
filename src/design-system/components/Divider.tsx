import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

export interface DividerProps {
  style?: StyleProp<ViewStyle>;
}

/**
 * Subtle 1px horizontal divider aligned with theme border tokens.
 */
export function Divider({ style }: DividerProps) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        {
          height: 1,
          width: '100%',
          backgroundColor: theme.colors.borderSubtle,
        },
        style,
      ]}
    />
  );
}
