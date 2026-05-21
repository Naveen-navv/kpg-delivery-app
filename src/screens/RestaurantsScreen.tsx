import { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import {
  Bike,
  CircleUserRound,
  MapPin,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Tag,
  Utensils,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchRestaurants } from '../api/kpgApi';
import { OfflineBanner } from '../components/OfflineBanner';
import { RestaurantCard } from '../components/RestaurantCard';
import { SearchPill } from '../components/SearchPill';
import { StateView } from '../components/StateView';
import { colors } from '../theme/colors';
import type { RestaurantsScreenProps } from '../types/navigation';
import type { Restaurant } from '../types/restaurant';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const categories = [
  {
    name: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1493770348161-369560ae357d?q=80&w=160&h=160&auto=format&fit=crop',
  },
  {
    name: 'Burgers',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=160&h=160&auto=format&fit=crop',
  },
  {
    name: 'Pizza',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=160&h=160&auto=format&fit=crop',
  },
  {
    name: 'Thai',
    image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?q=80&w=160&h=160&auto=format&fit=crop',
  },
  {
    name: 'Sushi',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=160&h=160&auto=format&fit=crop',
  },
];

export function RestaurantsScreen({ navigation }: RestaurantsScreenProps) {
  const isOnline = useOnlineStatus();
  const query = useInfiniteQuery({
    queryKey: ['restaurants'],
    queryFn: ({ pageParam }) => fetchRestaurants(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
  });

  const restaurants = useMemo(
    () => query.data?.pages.flatMap((page) => page.restaurants) ?? [],
    [query.data],
  );

  const uniqueRestaurants = useMemo(() => {
    const seen = new Set<number>();
    return restaurants.filter((restaurant) => {
      if (!restaurant.id || seen.has(restaurant.id)) {
        return false;
      }

      seen.add(restaurant.id);
      return true;
    });
  }, [restaurants]);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <OfflineBanner visible={!isOnline} />
      <FlashList
        ListEmptyComponent={
          query.isLoading ? (
            <View style={styles.skeletonWrap}>
              <StateView loading title="Finding restaurants" message="Loading nearby places..." />
              <View style={styles.skeletonCard} />
              <View style={styles.skeletonCard} />
            </View>
          ) : query.isError ? (
            <StateView
              title="Could not load restaurants"
              message="Please check your connection and try again."
            />
          ) : (
            <StateView title="No restaurants found" message="Try again in a few minutes." />
          )
        }
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <ActivityIndicator color={colors.black} style={styles.footerLoader} />
          ) : null
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.topRow}>
              <Pressable
                onPress={() => navigation.navigate('GeoLocation')}
                style={styles.locationButton}
              >
                <MapPin color={colors.black} size={13} strokeWidth={2.5} />
                <Text numberOfLines={1} style={styles.locationText}>
                  Ko Pha-ngan
                </Text>
              </Pressable>
            </View>

            <Text style={styles.title}>RESTAURANTS</Text>
            <SearchPill placeholder="Search for restaurants, food or drinks" />

            <ScrollView
              contentContainerStyle={styles.categoryList}
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              {categories.map((category) => (
                <View key={category.name} style={styles.categoryItem}>
                  <Image source={{ uri: category.image }} style={styles.categoryImage} />
                  <Text style={styles.categoryText}>{category.name}</Text>
                </View>
              ))}
            </ScrollView>

            <ScrollView
              contentContainerStyle={styles.filterList}
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              <View style={styles.roundFilter}>
                <SlidersHorizontal color={colors.black} size={14} />
              </View>
              <View style={styles.roundFilter}>
                <Bike color={colors.black} size={14} />
              </View>
              <View style={styles.promoFilter}>
                <Tag color={colors.black} size={12} fill={colors.black} />
                <Text style={styles.promoText}>Promos</Text>
              </View>
              <View style={styles.lightFilter}>
                <Text style={styles.lightFilterText}>Within 45 min</Text>
              </View>
            </ScrollView>
          </View>
        }
        contentContainerStyle={styles.listContent}
        data={uniqueRestaurants}
        keyExtractor={(item) => String(item.id)}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage) {
            query.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        renderItem={({ item }: { item: Restaurant }) => (
          <RestaurantCard
            restaurant={item}
            onPress={() => navigation.navigate('RestaurantDetail', { restaurant: item })}
          />
        )}
      />

      <View style={styles.bottomNav}>
        <View style={styles.selectedNav}>
          <Utensils color={colors.black} size={18} strokeWidth={2.8} />
          <Text style={styles.selectedNavText}>RESTAURANTS</Text>
        </View>
        <View style={styles.navItem}>
          <CircleUserRound color={colors.black} size={18} strokeWidth={2.4} />
          <Text style={styles.navText}>ACCOUNT</Text>
        </View>
        <Pressable onPress={() => navigation.navigate('GeoLocation')} style={styles.navItem}>
          <Search color={colors.black} size={18} strokeWidth={2.4} />
          <Text style={styles.navText}>ADDRESS</Text>
        </Pressable>
        <View style={styles.navItem}>
          <ShoppingBag color={colors.black} size={18} strokeWidth={2.4} />
          <Text style={styles.navText}>CART</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    backgroundColor: colors.white,
    flex: 1,
  },
  listContent: {
    paddingBottom: 92,
    paddingHorizontal: 12,
  },
  header: {
    paddingBottom: 14,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 38,
    justifyContent: 'flex-end',
  },
  locationButton: {
    alignItems: 'center',
    backgroundColor: colors.softMuted,
    borderRadius: 13,
    flexDirection: 'row',
    gap: 4,
    marginTop: 8,
    maxWidth: 140,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  locationText: {
    color: colors.black,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
  },
  title: {
    color: colors.black,
    fontFamily: 'FiraSans_800ExtraBold',
    fontSize: 20,
    marginBottom: 8,
    marginTop: 7,
  },
  categoryList: {
    gap: 16,
    paddingVertical: 14,
  },
  categoryItem: {
    alignItems: 'center',
    gap: 5,
    width: 54,
  },
  categoryImage: {
    borderRadius: 25,
    height: 50,
    resizeMode: 'cover',
    width: 50,
  },
  categoryText: {
    color: colors.black,
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
  },
  filterList: {
    gap: 8,
  },
  roundFilter: {
    alignItems: 'center',
    backgroundColor: '#EEEEEE',
    borderRadius: 16,
    height: 28,
    justifyContent: 'center',
    width: 32,
  },
  promoFilter: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 16,
    flexDirection: 'row',
    gap: 4,
    height: 28,
    paddingHorizontal: 10,
  },
  promoText: {
    color: colors.black,
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
  },
  lightFilter: {
    alignItems: 'center',
    backgroundColor: '#EEEEEE',
    borderRadius: 16,
    height: 28,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  lightFilterText: {
    color: colors.black,
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
  },
  footerLoader: {
    paddingVertical: 20,
  },
  skeletonWrap: {
    paddingTop: 20,
  },
  skeletonCard: {
    backgroundColor: '#EFEFEF',
    borderRadius: 10,
    height: 132,
    marginBottom: 18,
  },
  bottomNav: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 28,
    bottom: 14,
    elevation: 12,
    flexDirection: 'row',
    height: 60,
    justifyContent: 'space-around',
    left: 13,
    paddingHorizontal: 8,
    position: 'absolute',
    right: 13,
    shadowColor: colors.black,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
  selectedNav: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 22,
    gap: 2,
    height: 46,
    justifyContent: 'center',
    width: 82,
  },
  selectedNavText: {
    color: colors.black,
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 8,
  },
  navItem: {
    alignItems: 'center',
    gap: 5,
    justifyContent: 'center',
    width: 62,
  },
  navText: {
    color: colors.black,
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 7,
  },
});
