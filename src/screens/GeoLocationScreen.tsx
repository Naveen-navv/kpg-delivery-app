import { useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  StatusBar as NativeStatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { useQuery } from '@tanstack/react-query';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { FlashList } from '@shopify/flash-list';
import {
  ArrowLeft,
  Layers,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  X,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  type AddressResult,
  type Coordinates,
  reverseGeocode,
  searchAddresses,
} from '../api/nominatimApi';
import { StateView } from '../components/StateView';
import { colors } from '../theme/colors';
import type { GeoLocationScreenProps } from '../types/navigation';
import { useDebouncedValue } from '../hooks/useDebouncedValue';

const DEFAULT_CENTER: Coordinates = {
  latitude: 9.731875299999999,
  longitude: 100.0135929,
};

function mapHtml(center: Coordinates) {
  return `
<!doctype html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
    <style>
      html, body, #map { height: 100%; margin: 0; padding: 0; background: #f3f3f3; }
      .leaflet-control-attribution { display: none; }
    </style>
  </head>
  <body>
    <div id="map"></div>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script>
      const map = L.map('map', { zoomControl: false }).setView([${center.latitude}, ${center.longitude}], 16);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        crossOrigin: true
      }).addTo(map);

      function notifyCenter() {
        const center = map.getCenter();
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'center',
          latitude: center.lat,
          longitude: center.lng
        }));
      }

      map.on('moveend', notifyCenter);
      setTimeout(notifyCenter, 600);

      window.setCenter = function(lat, lng) {
        map.setView([lat, lng], 17, { animate: true });
      };
    </script>
  </body>
</html>
`;
}

export function GeoLocationScreen({ navigation }: GeoLocationScreenProps) {
  const webViewRef = useRef<WebView>(null);
  const [center, setCenter] = useState<Coordinates>(DEFAULT_CENTER);
  const [permissionState, setPermissionState] = useState<'checking' | 'granted' | 'denied' | 'unavailable'>(
    'checking',
  );
  const [selectedAddress, setSelectedAddress] = useState<AddressResult | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedCenter = useDebouncedValue(center, 750);
  const debouncedSearch = useDebouncedValue(search, 450);
  const html = useMemo(() => mapHtml(DEFAULT_CENTER), []);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return undefined;
    }

    NativeStatusBar.setTranslucent(true);
    NativeStatusBar.setBackgroundColor('transparent', true);
    NativeStatusBar.setBarStyle('dark-content', true);

    return () => {
      NativeStatusBar.setTranslucent(false);
      NativeStatusBar.setBackgroundColor(colors.white, true);
    };
  }, []);

  const reverseQuery = useQuery({
    queryKey: [
      'reverse-address',
      debouncedCenter.latitude.toFixed(5),
      debouncedCenter.longitude.toFixed(5),
    ],
    queryFn: () => reverseGeocode(debouncedCenter),
  });

  const searchQuery = useQuery({
    queryKey: ['address-search', debouncedSearch],
    queryFn: () => searchAddresses(debouncedSearch),
    enabled: isSearchOpen && debouncedSearch.trim().length > 1,
  });

  useEffect(() => {
    if (reverseQuery.data) {
      setSelectedAddress(reverseQuery.data);
    }
  }, [reverseQuery.data]);

  useEffect(() => {
    let isMounted = true;

    async function requestLocation() {
      try {
        const servicesEnabled = await Location.hasServicesEnabledAsync();
        if (!servicesEnabled) {
          setPermissionState('unavailable');
          return;
        }

        const permission = await Location.requestForegroundPermissionsAsync();
        if (!isMounted) {
          return;
        }

        if (permission.status !== 'granted') {
          setPermissionState('denied');
          return;
        }

        setPermissionState('granted');
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const nextCenter = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        setCenter(nextCenter);
        moveMap(nextCenter);
      } catch {
        if (isMounted) {
          setPermissionState('unavailable');
        }
      }
    }

    requestLocation();

    return () => {
      isMounted = false;
    };
  }, []);

  const moveMap = (coordinates: Coordinates) => {
    webViewRef.current?.injectJavaScript(
      `window.setCenter(${coordinates.latitude}, ${coordinates.longitude}); true;`,
    );
  };

  const onMessage = (event: WebViewMessageEvent) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data);
      if (payload.type === 'center') {
        setCenter({
          latitude: Number(payload.latitude),
          longitude: Number(payload.longitude),
        });
      }
    } catch {
      // Ignore non-JSON messages coming from the map runtime.
    }
  };

  const selectSearchResult = (result: AddressResult) => {
    const nextCenter = {
      latitude: result.latitude,
      longitude: result.longitude,
    };

    setSelectedAddress(result);
    setCenter(nextCenter);
    setIsSearchOpen(false);
    setSearch('');
    moveMap(nextCenter);
  };

  const centerOnUser = async () => {
    if (permissionState !== 'granted') {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setPermissionState('denied');
        return;
      }
      setPermissionState('granted');
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const nextCenter = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
    setCenter(nextCenter);
    moveMap(nextCenter);
  };

  return (
    <View style={styles.root}>
      <WebView
        ref={webViewRef}
        javaScriptEnabled
        onLoadEnd={() => moveMap(center)}
        onMessage={onMessage}
        originWhitelist={['*']}
        source={{ html }}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView edges={['top']} style={styles.topControls}>
        <View style={styles.searchRow}>
          <Pressable onPress={navigation.goBack} style={styles.circleButton}>
            <ArrowLeft color={colors.black} size={18} strokeWidth={2.4} />
          </Pressable>
          <Pressable onPress={() => setIsSearchOpen(true)} style={styles.searchBox}>
            <Search color="#A0A0A0" size={15} strokeWidth={2.2} />
            <Text numberOfLines={1} style={styles.searchText}>
              Search
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>

      <View pointerEvents="none" style={styles.fixedPin}>
        <View style={styles.pinOuter}>
          <View style={styles.pinInner} />
        </View>
        <View style={styles.pinShadow} />
      </View>

      <View style={styles.mapButtons}>
        <Pressable style={styles.circleButton}>
          <Layers color={colors.black} size={18} strokeWidth={2.2} />
        </Pressable>
        <Pressable onPress={centerOnUser} style={styles.circleButton}>
          <Navigation color={colors.black} fill={colors.black} size={17} strokeWidth={2.2} />
        </Pressable>
      </View>

      <View style={styles.addressSheet}>
        <Text style={styles.sheetLabel}>Delivery location</Text>
        <View style={styles.addressCard}>
          <MapPin color={colors.black} fill={colors.black} size={14} />
          <Text numberOfLines={3} style={styles.addressText}>
            {selectedAddress?.label ||
              (reverseQuery.isError
                ? 'Address unavailable. Move the map or try again.'
                : 'Finding address...')}
          </Text>
        </View>
        {permissionState === 'denied' || permissionState === 'unavailable' ? (
          <Text style={styles.permissionText}>
            Location access is {permissionState}. You can still choose a point manually.
          </Text>
        ) : null}
        <Pressable onPress={navigation.goBack} style={styles.saveButton}>
          <Text style={styles.saveText}>Save address</Text>
        </Pressable>
      </View>

      {isSearchOpen ? (
        <KeyboardAvoidingView
          behavior={Platform.select({ ios: 'padding', android: undefined })}
          style={styles.searchOverlay}
        >
          <SafeAreaView edges={['top']} style={styles.searchPanel}>
            <View style={styles.dragHandle} />
            <View style={styles.searchHeader}>
              <Text style={styles.searchTitle}>Select a delivery location</Text>
              <Pressable hitSlop={10} onPress={() => setIsSearchOpen(false)}>
                <X color={colors.black} size={20} strokeWidth={2.2} />
              </Pressable>
            </View>
            <View style={styles.searchInputWrap}>
              <Search color={colors.black} size={15} strokeWidth={2.2} />
              <TextInput
                autoFocus
                onChangeText={setSearch}
                placeholder="Search address"
                placeholderTextColor="#777777"
                style={styles.searchInput}
                value={search}
              />
            </View>
            <FlashList
              ListEmptyComponent={
                searchQuery.isFetching ? (
                  <StateView loading title="Searching" />
                ) : debouncedSearch.trim().length > 1 ? (
                  <StateView title="No matches" message="Try another street or landmark." />
                ) : null
              }
              data={searchQuery.data ?? []}
              keyExtractor={(item) => `${item.latitude}-${item.longitude}-${item.label}`}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <Pressable onPress={() => selectSearchResult(item)} style={styles.resultRow}>
                  <LocateFixed color="#4E4E4E" size={17} strokeWidth={2.4} />
                  <View style={styles.resultTextWrap}>
                    <Text numberOfLines={1} style={styles.resultTitle}>
                      {item.shortLabel}
                    </Text>
                    <Text numberOfLines={1} style={styles.resultSubtitle}>
                      {item.label}
                    </Text>
                  </View>
                </Pressable>
              )}
            />
          </SafeAreaView>
        </KeyboardAvoidingView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: '#EAF0F2',
    flex: 1,
  },
  topControls: {
    left: 0,
    paddingHorizontal: 12,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  searchRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingTop: 16,
  },
  circleButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 20,
    elevation: 4,
    height: 40,
    justifyContent: 'center',
    shadowColor: colors.black,
    shadowOffset: { height: 3, width: 0 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    width: 40,
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 14,
    elevation: 6,
    flex: 1,
    flexDirection: 'row',
    gap: 7,
    height: 44,
    paddingHorizontal: 14,
    shadowColor: colors.black,
    shadowOffset: { height: 4, width: 0 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
  searchText: {
    color: '#9A9A9A',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
  },
  fixedPin: {
    alignItems: 'center',
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: '38%',
  },
  pinOuter: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  pinInner: {
    backgroundColor: '#FF9D00',
    borderRadius: 10,
    height: 20,
    width: 20,
  },
  pinShadow: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 8,
    height: 8,
    marginTop: 7,
    width: 16,
  },
  mapButtons: {
    bottom: 188,
    flexDirection: 'row',
    justifyContent: 'space-between',
    left: 12,
    position: 'absolute',
    right: 12,
  },
  addressSheet: {
    backgroundColor: colors.white,
    borderTopColor: colors.muted,
    borderTopWidth: 1,
    bottom: 0,
    left: 0,
    padding: 10,
    paddingBottom: 22,
    position: 'absolute',
    right: 0,
  },
  sheetLabel: {
    color: colors.black,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    marginBottom: 7,
  },
  addressCard: {
    alignItems: 'flex-start',
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 8,
    minHeight: 52,
    padding: 11,
  },
  addressText: {
    color: colors.black,
    flex: 1,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    lineHeight: 16,
  },
  permissionText: {
    color: '#686868',
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    marginTop: 7,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 10,
    height: 42,
    justifyContent: 'center',
    marginTop: 10,
  },
  saveText: {
    color: colors.black,
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
  },
  searchOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  searchPanel: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    elevation: 12,
    height: '60%',
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
  },
  dragHandle: {
    alignSelf: 'center',
    backgroundColor: colors.muted,
    borderRadius: 2,
    height: 3,
    marginBottom: 12,
    marginTop: 8,
    width: 34,
  },
  searchHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  searchTitle: {
    color: colors.black,
    fontFamily: 'FiraSans_700Bold',
    fontSize: 14,
  },
  searchInputWrap: {
    alignItems: 'center',
    borderColor: colors.primary,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 35,
    marginHorizontal: 10,
    marginTop: 12,
    paddingHorizontal: 10,
  },
  searchInput: {
    color: colors.black,
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    padding: 0,
  },
  resultRow: {
    alignItems: 'center',
    borderBottomColor: '#EFEFEF',
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 58,
    paddingHorizontal: 12,
  },
  resultTextWrap: {
    flex: 1,
  },
  resultTitle: {
    color: colors.black,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },
  resultSubtitle: {
    color: '#707070',
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    marginTop: 3,
  },
});
