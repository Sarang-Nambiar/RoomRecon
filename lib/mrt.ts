// Singapore MRT line colors, and which lines serve each station in the listings.
export const LINES = {
  NS: { name: "North-South Line", color: "#d42e12" },
  EW: { name: "East-West Line", color: "#009645" },
  NE: { name: "North East Line", color: "#9900aa" },
  CC: { name: "Circle Line", color: "#fa9e0d" },
  DT: { name: "Downtown Line", color: "#005ec4" },
  TE: { name: "Thomson-East Coast Line", color: "#9d5b25" },
  LRT: { name: "LRT", color: "#748477" },
} as const;
export type LineCode = keyof typeof LINES;

const STATIONS: Record<string, LineCode[]> = {
  "aljunied": ["EW"],
  "bedok": ["EW"],
  "bishan": ["NS", "CC"],
  "bukit batok": ["NS"],
  "buona vista": ["EW", "CC"],
  "clementi": ["EW"],
  "dover": ["EW"],
  "holland village": ["CC"],
  "hougang": ["NE"],
  "jurong east": ["NS", "EW"],
  "kovan": ["NE"],
  "novena": ["NS"],
  "one-north": ["CC"],
  "orchard": ["NS", "TE"],
  "paya lebar": ["EW", "CC"],
  "punggol": ["NE", "LRT"],
  "queenstown": ["EW"],
  "redhill": ["EW"],
  "sengkang": ["NE", "LRT"],
  "serangoon": ["NE", "CC"],
  "tampines": ["EW", "DT"],
  "tiong bahru": ["EW"],
  "toa payoh": ["NS"],
  "woodlands": ["NS", "TE"],
  "yishun": ["NS"],
};

export function stationLines(mrt: string | null): LineCode[] {
  if (!mrt) return [];
  return STATIONS[mrt.toLowerCase().replace(/\s*mrt$/, "").trim()] ?? [];
}
