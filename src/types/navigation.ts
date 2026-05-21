import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Restaurant } from './restaurant';

export type RootStackParamList = {
  Restaurants: undefined;
  RestaurantDetail: { restaurant: Restaurant };
  GeoLocation: undefined;
};

export type RestaurantsScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'Restaurants'
>;

export type RestaurantDetailScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'RestaurantDetail'
>;

export type GeoLocationScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'GeoLocation'
>;
