export type Restaurant = {
  id: number;
  name: string;
  description?: string | null;
  logo_url?: string | null;
  image_url?: string | null;
  rating?: string | number | null;
  rating_count?: number | null;
  distance?: number | string | null;
  is_active?: number | boolean | null;
  is_pinned?: number | boolean | null;
  is_sponsored?: boolean | null;
  is_ecofriendly?: boolean | null;
  is_pureveg?: boolean | null;
  delivery_time?: string | number | null;
  has_selfpickup?: boolean | null;
};

export type RestaurantListResponse = {
  restaurants?: Restaurant[];
  page?: number;
  has_more?: boolean;
};

export type MenuItem = {
  id: number;
  restaurant_id?: number;
  item_category_id?: number;
  name?: string | null;
  price?: string | number | null;
  old_price?: string | number | null;
  image?: string | null;
  placeholder_image?: string | null;
  is_recommended?: number | boolean | null;
  is_popular?: number | boolean | null;
  is_new?: number | boolean | null;
  manage_stock?: boolean | null;
  stock_qty?: number | null;
  desc?: string | null;
  is_active?: boolean | null;
  is_veg?: number | boolean | null;
  category_name?: string | null;
};

export type RestaurantItemsResponse = {
  recommended?: MenuItem[];
  items?: Record<string, MenuItem[]> | MenuItem[];
};

export type MenuListRow =
  | { type: 'section'; id: string; title: string }
  | { type: 'item'; id: string; item: MenuItem };
