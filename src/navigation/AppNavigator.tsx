import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GeoLocationScreen } from '../screens/GeoLocationScreen';
import { RestaurantDetailScreen } from '../screens/RestaurantDetailScreen';
import { RestaurantsScreen } from '../screens/RestaurantsScreen';
import type { RootStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen component={RestaurantsScreen} name="Restaurants" />
        <Stack.Screen component={RestaurantDetailScreen} name="RestaurantDetail" />
        <Stack.Screen component={GeoLocationScreen} name="GeoLocation" />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
