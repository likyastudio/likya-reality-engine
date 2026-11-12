/**
 * Map provider adapter. The UI only ever asks this module for a MapLibre style,
 * so switching tile providers is a matter of environment variables:
 *
 *   NEXT_PUBLIC_MAP_PROVIDER = osm | maptiler | custom | none   (default: osm)
 *   NEXT_PUBLIC_MAPTILER_KEY = <key>            (for "maptiler")
 *   NEXT_PUBLIC_MAP_STYLE_URL = <style.json>    (for "custom", any MapLibre-compatible style)
 *
 * "none" disables network tiles entirely; the built-in schematic map is used instead.
 */

export type MapProviderName = "osm" | "maptiler" | "custom" | "none";

export interface MapConfig {
  provider: MapProviderName;
  /** A style URL, an inline style object, or null when network tiles are disabled. */
  style: string | Record<string, unknown> | null;
  attribution: string;
}

const OSM_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 19,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [
    {
      id: "osm",
      type: "raster",
      source: "osm",
      // Tone the tiles down so they sit inside the night-sea palette.
      paint: { "raster-saturation": -0.45, "raster-brightness-max": 0.82, "raster-contrast": 0.08 },
    },
  ],
};

export function getMapConfig(
  env: { provider?: string; maptilerKey?: string; styleUrl?: string } = {
    provider: process.env.NEXT_PUBLIC_MAP_PROVIDER,
    maptilerKey: process.env.NEXT_PUBLIC_MAPTILER_KEY,
    styleUrl: process.env.NEXT_PUBLIC_MAP_STYLE_URL,
  },
): MapConfig {
  const wanted = (env.provider || "osm").toLowerCase();
  if (wanted === "none") return { provider: "none", style: null, attribution: "" };
  if (wanted === "maptiler" && env.maptilerKey) {
    return {
      provider: "maptiler",
      style: `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${encodeURIComponent(env.maptilerKey)}`,
      attribution: "© MapTiler © OpenStreetMap contributors",
    };
  }
  if (wanted === "custom" && env.styleUrl) return { provider: "custom", style: env.styleUrl, attribution: "" };
  // Misconfigured providers fall back to OpenStreetMap rather than breaking the map.
  return { provider: "osm", style: OSM_STYLE, attribution: "© OpenStreetMap contributors" };
}

/** Region shown by default: the Gulf of Antalya from Olympos to Side. */
export const ANTALYA_BOUNDS = { west: 30.33, south: 36.3, east: 31.52, north: 37.08 };
export const ANTALYA_CENTER = { lat: 36.82, lng: 30.86 };
