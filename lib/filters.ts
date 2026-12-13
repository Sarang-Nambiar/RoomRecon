// Filters a user sets by hand in the search panel. Client-safe: types and helpers only.
export type ManualFilters = {
  min_price: number | null;
  max_price: number | null;
  area: string[]; // MRT stations or neighbourhoods
  room_type: "whole_unit" | "master_room" | "common_room" | null;
  min_bedrooms: number | null; // 0 = studio
  cooking_allowed: boolean;
  aircon: boolean;
  owner_not_staying: boolean;
  utilities_included: boolean;
  visitors_allowed: boolean;
  move_in: string | null; // YYYY-MM-DD, "available by"
};

export const NO_FILTERS: ManualFilters = {
  min_price: null, max_price: null, area: [], room_type: null, min_bedrooms: null,
  cooking_allowed: false, aircon: false, owner_not_staying: false, utilities_included: false, visitors_allowed: false,
  move_in: null,
};

export const activeFilterCount = (f: ManualFilters) =>
  (f.min_price != null || f.max_price != null ? 1 : 0) + (f.area.length ? 1 : 0) + (f.room_type ? 1 : 0) +
  (f.min_bedrooms != null ? 1 : 0) + (f.move_in ? 1 : 0) +
  [f.cooking_allowed, f.aircon, f.owner_not_staying, f.utilities_included, f.visitors_allowed].filter(Boolean).length;
