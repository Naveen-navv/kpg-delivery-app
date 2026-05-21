import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type StateViewProps = {
  title: string;
  message?: string;
  loading?: boolean;
};

export function StateView({ title, message, loading = false }: StateViewProps) {
  return (
    <View style={styles.container}>
      {loading ? <ActivityIndicator color={colors.black} size="large" /> : null}
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
    minHeight: 220,
    padding: 24,
  },
  title: {
    color: colors.black,
    fontFamily: 'FiraSans_700Bold',
    fontSize: 17,
    textAlign: 'center',
  },
  message: {
    color: '#666666',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
});
