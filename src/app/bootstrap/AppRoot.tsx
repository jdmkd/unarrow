import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { APP_IDENTITY } from '@/constants/appIdentity';

/**
 * Root application shell for UNARROW: THE LAST MOVE.
 * Cross-platform responsive bootstrap placeholder — UI and gameplay are implemented in later phases.
 */
export function AppRoot() {
  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <Text style={styles.title}>{APP_IDENTITY.brandName}</Text>
        <Text style={styles.subtitle}>{APP_IDENTITY.subtitle}</Text>
      </View>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 4,
    color: '#F8FAFC',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
  },
});
