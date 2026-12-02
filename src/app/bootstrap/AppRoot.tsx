import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

/**
 * Root application shell for UNARROW: THE LAST MOVE.
 * Phase 0 bootstrap placeholder — UI and gameplay are implemented in later phases.
 */
export function AppRoot() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>UNARROW</Text>
      <Text style={styles.subtitle}>The Last Move</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 4,
    color: '#F8FAFC',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: '#94A3B8',
  },
});
