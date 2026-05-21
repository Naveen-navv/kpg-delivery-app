import type {
  MenuListRow,
  RestaurantItemsResponse,
  RestaurantListResponse,
} from '../types/restaurant';

const BASE_URL = 'https://hub.delivery-kpg.com/api/v2';
const ASSET_BASE_URL = 'https://hub.delivery-kpg.com';
const DEFAULT_LATITUDE = 9.731875299999999;
const DEFAULT_LONGITUDE = 100.0135929;

async function requestJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchRestaurants(page = 1, limit = 5) {
  const url =
    `${BASE_URL}/restaurants?latitude=${DEFAULT_LATITUDE}` +
    `&longitude=${DEFAULT_LONGITUDE}&limit=${limit}&page=${page}`;

  const data = await requestJson<RestaurantListResponse>(url);
  return {
    restaurants: Array.isArray(data.restaurants) ? data.restaurants : [],
    page: data.page ?? page,
    hasMore: Boolean(data.has_more),
  };
}

export async function fetchRestaurantItems(restaurantId: number) {
  return requestJson<RestaurantItemsResponse>(
    `${BASE_URL}/restaurants/${restaurantId}/items`,
  );
}

export function normalizeKpgImageUrl(url?: string | null) {
  if (!url) {
    return null;
  }

  if (url.startsWith('http')) {
    return url;
  }

  return `${ASSET_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}

export function toMenuRows(data?: RestaurantItemsResponse): MenuListRow[] {
  if (!data?.items) {
    return [];
  }

  const seen = new Set<number>();
  const rows: MenuListRow[] = [];
  const categories = Array.isArray(data.items)
    ? data.items.reduce<Record<string, typeof data.items>>((acc, item) => {
        const category = item.category_name || 'Popular';
        acc[category] = [...(acc[category] ?? []), item];
        return acc;
      }, {})
    : data.items;

  Object.entries(categories).forEach(([category, items]) => {
    const cleanItems = (Array.isArray(items) ? items : []).filter((item) => {
      if (!item?.id || seen.has(item.id)) {
        return false;
      }

      seen.add(item.id);
      return item.is_active !== false;
    });

    if (cleanItems.length === 0) {
      return;
    }

    rows.push({
      type: 'section',
      id: `section-${category}`,
      title: category,
    });

    cleanItems.forEach((item) => {
      rows.push({
        type: 'item',
        id: `item-${item.id}`,
        item,
      });
    });
  });

  return rows;
}
