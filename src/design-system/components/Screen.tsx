import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { MAX_CONTENT_WIDTH } from '../tokens/spacing';

export interface ScreenProps {
  header?: ReactNode;
  footer?: ReactNode;
  scrollable?: boolean;
  centered?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/**
 * Cross-platform screen layout primitive with safe-area inset handling,
 * responsive max-width centering, and dedicated top/center/bottom regions.
 */
export function Screen({
  header,
  footer,
  scrollable = false,
  centered = false,
  contentStyle,
  children,
}: ScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const topPadding = insets.top > 0 ? insets.top + theme.spacing.sm : theme.spacing.lg;
  const bottomPadding = insets.bottom > 0 ? insets.bottom + theme.spacing.sm : theme.spacing.lg;

  const body = (
    <View
      style={[
        styles.body,
        {
          paddingHorizontal: theme.spacing.md,
          paddingTop: header ? 0 : topPadding,
          paddingBottom: footer ? 0 : bottomPadding,
        },
        centered ? styles.bodyCentered : undefined,
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: theme.colors.background,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <View style={[styles.frame, { maxWidth: MAX_CONTENT_WIDTH }]}>
        {header ? (
          <View
            style={[
              styles.header,
              {
                paddingHorizontal: theme.spacing.md,
                paddingTop: topPadding,
                paddingBottom: theme.spacing.sm,
              },
            ]}
          >
            {header}
          </View>
        ) : null}

        {scrollable ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {body}
          </ScrollView>
        ) : (
          <View style={styles.flex}>{body}</View>
        )}

        {footer ? (
          <View
            style={[
              styles.footer,
              {
                paddingHorizontal: theme.spacing.md,
                paddingTop: theme.spacing.sm,
                paddingBottom: bottomPadding,
              },
            ]}
          >
            {footer}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    width: '100%',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    width: '100%',
  },
  body: {
    flex: 1,
    width: '100%',
  },
  bodyCentered: {
    justifyContent: 'center',
  },
  footer: {
    width: '100%',
  },
});
