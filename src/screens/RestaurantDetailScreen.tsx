import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Clock3, Heart, Search, Star } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchRestaurantItems, toMenuRows } from '../api/kpgApi';
import { MenuItemCard } from '../components/MenuItemCard';
import { StateView } from '../components/StateView';
import { colors } from '../theme/colors';
import type { RestaurantDetailScreenProps } from '../types/navigation';
import type { MenuItem } from '../types/restaurant';

type DisplayRow =
  | { type: 'section'; id: string; title: string }
  | { type: 'items'; id: string; items: MenuItem[] };

function buildDisplayRows(items: ReturnType<typeof toMenuRows>): DisplayRow[] {
  const rows: DisplayRow[] = [];
  let pending: MenuItem[] = [];

  items.forEach((row) => {
    if (row.type === 'section') {
      if (pending.length) {
        rows.push({ type: 'items', id: `items-${rows.length}`, items: pending });
        pending = [];
      }

      rows.push(row);
      return;
    }

    pending.push(row.item);

    if (pending.length === 2) {
      rows.push({ type: 'items', id: `items-${row.item.id}`, items: pending });
      pending = [];
    }
  });

  if (pending.length) {
    rows.push({ type: 'items', id: `items-tail-${pending[0].id}`, items: pending });
  }

  return rows;
}

export function RestaurantDetailScreen({ navigation, route }: RestaurantDetailScreenProps) {
  const { restaurant } = route.params;
  const [isFavourite, setIsFavourite] = useState(false);
  const [quantities, setQuantities] = useState<Record<number, number>>({});

  const query = useQuery({
    queryKey: ['restaurant-items', restaurant.id],
    queryFn: () => fetchRestaurantItems(restaurant.id),
  });

  const rows = useMemo(() => buildDisplayRows(toMenuRows(query.data)), [query.data]);

  const addItem = (id: number) => {
    setQuantities((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
  };

  const removeItem = (id: number) => {
    setQuantities((current) => {
      const nextQuantity = Math.max((current[id] ?? 0) - 1, 0);
      const next = { ...current };

      if (nextQuantity === 0) {
        delete next[id];
      } else {
        next[id] = nextQuantity;
      }

      return next;
    });
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.topBar}>
        <Pressable hitSlop={10} onPress={navigation.goBack}>
          <ArrowLeft color={colors.black} size={21} strokeWidth={2.4} />
        </Pressable>
        <View style={styles.segment}>
          <Text style={styles.segmentActive}>Order</Text>
          <Text style={styles.segmentText}>Visit</Text>
        </View>
        <View style={styles.actions}>
          <Search color={colors.black} size={20} strokeWidth={2.2} />
          <Pressable hitSlop={10} onPress={() => setIsFavourite((value) => !value)}>
            <Heart
              color={colors.black}
              fill={isFavourite ? colors.black : 'transparent'}
              size={21}
              strokeWidth={2.2}
            />
          </Pressable>
        </View>
      </View>

      <FlashList
        ListEmptyComponent={
          query.isLoading ? (
            <StateView loading title="Loading menu" message="Fetching dishes for this restaurant." />
          ) : query.isError ? (
            <StateView
              title="Could not load the menu"
              message="The restaurant may be unavailable right now."
            />
          ) : (
            <StateView title="No items available" message="Please check this restaurant later." />
          )
        }
        ListFooterComponent={
          query.isFetching && rows.length ? (
            <ActivityIndicator color={colors.black} style={styles.loader} />
          ) : null
        }
        ListHeaderComponent={
          <View style={styles.restaurantHeader}>
            <Text numberOfLines={2} style={styles.restaurantName}>
              {restaurant.name || 'Restaurant'}
            </Text>
            <Text numberOfLines={1} style={styles.address}>
              125 Sukhumvit Soi 13, Bangkok 10110
            </Text>
            <View style={styles.metaRow}>
              <View style={styles.metaChip}>
                <Star color={colors.black} fill={colors.black} size={12} />
                <Text style={styles.metaText}>
                  {restaurant.rating ?? '4.5'} ({restaurant.rating_count ?? 42})
                </Text>
              </View>
              <View style={styles.metaChip}>
                <Clock3 color={colors.black} size={12} strokeWidth={2.3} />
                <Text style={styles.metaText}>{restaurant.delivery_time ?? '20-25'} min</Text>
              </View>
              <Text style={styles.openText}>Open until 8:00pm</Text>
            </View>
          </View>
        }
        contentContainerStyle={styles.content}
        data={rows}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          if (item.type === 'section') {
            return <Text style={styles.sectionTitle}>{item.title}</Text>;
          }

          return (
            <View style={styles.itemRow}>
              {item.items.map((menuItem) => (
                <MenuItemCard
                  key={menuItem.id}
                  item={menuItem}
                  onAdd={() => addItem(menuItem.id)}
                  onRemove={() => removeItem(menuItem.id)}
                  quantity={quantities[menuItem.id] ?? 0}
                />
              ))}
              {item.items.length === 1 ? <View style={styles.emptySlot} /> : null}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    backgroundColor: colors.white,
    flex: 1,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 50,
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  segment: {
    alignItems: 'center',
    backgroundColor: '#F4F4F4',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 3,
    padding: 3,
  },
  segmentActive: {
    backgroundColor: colors.white,
    borderRadius: 13,
    color: colors.black,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    overflow: 'hidden',
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  segmentText: {
    color: '#888888',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
  },
  content: {
    paddingBottom: 22,
    paddingHorizontal: 12,
  },
  restaurantHeader: {
    paddingBottom: 12,
  },
  restaurantName: {
    color: colors.black,
    fontFamily: 'FiraSans_700Bold',
    fontSize: 22,
    lineHeight: 27,
  },
  address: {
    color: '#747474',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    marginTop: 3,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  metaChip: {
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  metaText: {
    color: colors.black,
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
  },
  openText: {
    color: colors.green,
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
  },
  sectionTitle: {
    color: colors.black,
    fontFamily: 'FiraSans_700Bold',
    fontSize: 18,
    marginBottom: 10,
    marginTop: 6,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  emptySlot: {
    width: '48%',
  },
  loader: {
    paddingVertical: 16,
  },
});
