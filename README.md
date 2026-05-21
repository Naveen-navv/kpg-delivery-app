# KPG Delivery App Demo

A small Expo + React Native TypeScript demo for the Delivery KPG assignment. The app includes the three requested screens:

- Restaurant list with paginated API loading and FlashList
- Restaurant detail/menu screen with add and quantity counter controls
- OpenStreetMap delivery location picker with Nominatim reverse geocoding/search

## Setup

```bash
npm install
npm run start
```

Then open the project with Expo Go or an emulator.

Useful checks:

```bash
npm run typecheck
```

## Architecture

```text
src/
  api/          KPG and Nominatim API helpers
  components/   Shared cards, states, search, offline banner
  hooks/        Debounce and network status hooks
  navigation/   Native stack navigator
  screens/      Restaurant list, detail, geolocation screens
  theme/        Shared colors
  types/        API and navigation types
```

## Key Decisions

- **Expo** keeps the demo quick to run and avoids native project noise.
- **TanStack Query** handles loading, error, retry, cache, and pagination state.
- **FlashList** is used for both restaurant and menu rendering.
- **OpenStreetMap is rendered through WebView/Leaflet**, so the map does not use Google Maps or Apple Maps.
- **Nominatim calls are debounced** to avoid excessive reverse geocoding while the map moves.
- **Incomplete API data is tolerated** with fallbacks for images, names, prices, ratings, and empty menu categories.
- **NetInfo** provides a simple offline banner.

## Trade-offs

- Cart state is local to the restaurant detail screen because this assignment only needs a three-screen demo.
- The map uses Leaflet from a CDN inside WebView, which is simple and OSM-compliant for a demo. A production app would bundle the map assets or use a dedicated OSM-native map SDK.
- Favourites are local UI state only. Persisting them would be straightforward with AsyncStorage or a small store if the scope grows.
