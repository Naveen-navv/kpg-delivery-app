import { StyleSheet, Text, View } from 'react-native';
import { Search } from 'lucide-react-native';
import { colors } from '../theme/colors';

type SearchPillProps = {
  placeholder: string;
};

export function SearchPill({ placeholder }: SearchPillProps) {
  return (
    <View style={styles.container}>
      <Search color="#8A8A8A" size={15} strokeWidth={2.2} />
      <Text numberOfLines={1} style={styles.placeholder}>
        {placeholder}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 8,
    height: 34,
    paddingHorizontal: 12,
  },
  placeholder: {
    color: '#8A8A8A',
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
});
