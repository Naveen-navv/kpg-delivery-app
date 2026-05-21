import { Image, ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { Clock3, Leaf, Star, TicketPercent } from 'lucide-react-native';
import { colors } from '../theme/colors';
import type { Restaurant } from '../types/restaurant';
import { normalizeKpgImageUrl } from '../api/kpgApi';

type RestaurantCardProps = {
  restaurant: Restaurant;
  onPress: () => void;
};

const fallbackRestaurantImage =
  'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=1200&auto=format&fit=crop';

export function RestaurantCard({ restaurant, onPress }: RestaurantCardProps) {
  const rating = restaurant.rating ?? '4.8';
  const ratingCount = restaurant.rating_count ?? 89;
  const distance = Number(restaurant.distance ?? 1.8).toFixed(1);
  const deliveryTime = restaurant.delivery_time ?? '30-35';
  const imageUrl = normalizeKpgImageUrl(restaurant.image_url);
  const logoUrl = normalizeKpgImageUrl(restaurant.logo_url);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <ImageBackground
        imageStyle={styles.image}
        source={{ uri: imageUrl || fallbackRestaurantImage }}
        style={styles.imageWrap}
      >
        {logoUrl ? (
          <Image source={{ uri: logoUrl }} style={styles.logo} />
        ) : (
          <View style={styles.logoFallback}>
            <Text style={styles.logoText}>{restaurant.name.slice(0, 1)}</Text>
          </View>
        )}
      </ImageBackground>

      <View style={styles.infoRow}>
        <View style={styles.infoMain}>
          <Text numberOfLines={1} style={styles.name}>
            {restaurant.name || 'Restaurant'}
          </Text>
          <Text numberOfLines={1} style={styles.cuisine}>
            {restaurant.description || 'Food, beverages, delivery'}
          </Text>
          <View style={styles.tags}>
            <View style={styles.yellowTag}>
              <TicketPercent color={colors.black} size={10} strokeWidth={2.5} />
              <Text style={styles.yellowTagText}>5% Coupon</Text>
            </View>
            {restaurant.is_ecofriendly ? (
              <View style={styles.greenTag}>
                <Leaf color={colors.green} size={10} strokeWidth={2.5} />
                <Text style={styles.greenTagText}>Eco-friendly</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.meta}>
          <View style={styles.ratingRow}>
            <Star color={colors.black} fill={colors.black} size={10} />
            <Text style={styles.metaText}>
              {rating} ({ratingCount})
            </Text>
          </View>
          <View style={styles.ratingRow}>
            <Clock3 color={colors.black} size={10} strokeWidth={2.4} />
            <Text style={styles.metaText}>{deliveryTime} min</Text>
          </View>
          <Text style={styles.distance}>{distance} km</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    marginBottom: 18,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.995 }],
  },
  imageWrap: {
    height: 132,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  image: {
    borderRadius: 10,
  },
  logo: {
    backgroundColor: colors.white,
    borderRadius: 22,
    height: 44,
    marginBottom: 10,
    marginLeft: 10,
    width: 44,
  },
  logoFallback: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    marginBottom: 10,
    marginLeft: 10,
    width: 44,
  },
  logoText: {
    color: colors.black,
    fontFamily: 'FiraSans_700Bold',
    fontSize: 18,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 7,
  },
  infoMain: {
    flex: 1,
  },
  name: {
    color: colors.black,
    fontFamily: 'FiraSans_700Bold',
    fontSize: 16,
  },
  cuisine: {
    color: '#777777',
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    marginTop: 2,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  yellowTag: {
    alignItems: 'center',
    backgroundColor: '#FFF2A8',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  yellowTagText: {
    color: colors.black,
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
  },
  greenTag: {
    alignItems: 'center',
    backgroundColor: '#E7F7E7',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  greenTagText: {
    color: colors.green,
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
  },
  meta: {
    alignItems: 'flex-end',
    gap: 5,
    paddingTop: 2,
    width: 82,
  },
  ratingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 3,
  },
  metaText: {
    color: colors.black,
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
  },
  distance: {
    color: '#777777',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
  },
});
