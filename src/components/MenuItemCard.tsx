import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { Flame, Leaf, Minus, Plus, Sparkles } from 'lucide-react-native';
import { colors } from '../theme/colors';
import type { MenuItem } from '../types/restaurant';
import { normalizeKpgImageUrl } from '../api/kpgApi';

type MenuItemCardProps = {
  item: MenuItem;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
};

const fallbackFoodImage =
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=800&auto=format&fit=crop';

function cleanPrice(price: MenuItem['price']) {
  const numeric = Number(price ?? 0);
  return Number.isFinite(numeric) && numeric > 0 ? `฿ ${numeric.toFixed(0)}` : '฿ --';
}

export function MenuItemCard({ item, quantity, onAdd, onRemove }: MenuItemCardProps) {
  const imageUrl = normalizeKpgImageUrl(item.image || item.placeholder_image);

  return (
    <View style={styles.card}>
      <ImageBackground
        imageStyle={styles.image}
        source={{ uri: imageUrl || fallbackFoodImage }}
        style={styles.imageWrap}
      >
        {Number(item.old_price ?? 0) > Number(item.price ?? 0) && Number(item.old_price ?? 0) > 0 ? (
          <View style={styles.discount}>
            <Text style={styles.discountText}>-10%</Text>
          </View>
        ) : null}
        <View style={styles.actionWrap}>
          {quantity > 0 ? (
            <View style={styles.counter}>
              <Pressable hitSlop={8} onPress={onRemove}>
                <Minus color={colors.black} size={14} strokeWidth={3} />
              </Pressable>
              <Text style={styles.quantity}>{quantity}</Text>
              <Pressable hitSlop={8} onPress={onAdd}>
                <Plus color={colors.black} size={14} strokeWidth={3} />
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={onAdd} style={styles.addButton}>
              <Plus color={colors.black} size={19} strokeWidth={2.8} />
            </Pressable>
          )}
        </View>
      </ImageBackground>
      <Text numberOfLines={2} style={styles.name}>
        {item.name || 'Unnamed item'}
      </Text>
      <Text style={styles.price}>{cleanPrice(item.price)}</Text>
      <View style={styles.badges}>
        {item.is_veg ? (
          <View style={styles.badge}>
            <Leaf color={colors.green} size={10} strokeWidth={3} />
            <Text style={styles.vegan}>Vegan</Text>
          </View>
        ) : null}
        {item.is_popular ? (
          <View style={styles.badge}>
            <Flame color={colors.orange} fill={colors.orange} size={10} strokeWidth={2.6} />
            <Text style={styles.popular}>Popular</Text>
          </View>
        ) : null}
        {item.is_new ? (
          <View style={styles.badge}>
            <Sparkles color={colors.red} size={10} strokeWidth={2.8} />
            <Text style={styles.spicy}>New</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 18,
    width: '48%',
  },
  imageWrap: {
    aspectRatio: 1,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  image: {
    borderRadius: 10,
  },
  discount: {
    alignSelf: 'flex-start',
    backgroundColor: colors.red,
    borderBottomRightRadius: 9,
    borderTopLeftRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  discountText: {
    color: colors.white,
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
  },
  actionWrap: {
    alignItems: 'flex-end',
    padding: 8,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    shadowColor: colors.black,
    shadowOpacity: 0.18,
    shadowRadius: 6,
    width: 36,
  },
  counter: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 8,
    minWidth: 82,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  quantity: {
    color: colors.black,
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
    minWidth: 12,
    textAlign: 'center',
  },
  name: {
    color: colors.black,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    lineHeight: 15,
    marginTop: 7,
  },
  price: {
    color: colors.black,
    fontFamily: 'FiraSans_800ExtraBold',
    fontSize: 14,
    marginTop: 1,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 3,
  },
  badge: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
  },
  vegan: {
    color: colors.green,
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 10,
  },
  popular: {
    color: colors.orange,
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 10,
  },
  spicy: {
    color: colors.red,
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 10,
  },
});
