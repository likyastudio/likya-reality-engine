"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import type { Map as MLMap, Marker } from "maplibre-gl";
import { ANTALYA_BOUNDS, type MapConfig } from "./provider";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  visited?: boolean;
}

const LINE_SOURCE = "likya-route";

/**
 * Interactive map built on MapLibre GL. If the style or tiles cannot be loaded
 * (offline, blocked, bad key) it calls `onFail` so the caller can show the schematic map.
 */
export function MapView({
  config,
  points,
  selectedId,
  onSelect,
  line,
  userPos,
  onFail,
  label,
}: {
  config: MapConfig;
  points: MapPoint[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  line?: { lat: number; lng: number }[];
  userPos?: { lat: number; lng: number } | null;
  onFail: () => void;
  label: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markers = useRef<Map<string, Marker>>(new Map());
  const userMarker = useRef<Marker | null>(null);
  const libRef = useRef<typeof import("maplibre-gl") | null>(null);
  const readyRef = useRef(false);
  const latest = useRef({ points, selectedId, onSelect, line, userPos, onFail });
  useEffect(() => {
    latest.current = { points, selectedId, onSelect, line, userPos, onFail };
  });

  const sync = () => {
    const map = mapRef.current;
    const lib = libRef.current;
    if (!map || !lib || !readyRef.current) return;
    const { points: pts, selectedId: sel, line: ln, userPos: me } = latest.current;

    const wanted = new Set(pts.map((p) => p.id));
    for (const [id, marker] of markers.current) {
      if (!wanted.has(id)) {
        marker.remove();
        markers.current.delete(id);
      }
    }
    for (const p of pts) {
      let marker = markers.current.get(p.id);
      if (!marker) {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "map-pin";
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          latest.current.onSelect(p.id);
        });
        marker = new lib.Marker({ element: el, anchor: "bottom" }).setLngLat([p.lng, p.lat]).addTo(map);
        markers.current.set(p.id, marker);
      }
      const el = marker.getElement();
      el.setAttribute("aria-label", p.label);
      el.title = p.label;
      el.dataset.active = String(p.id === sel);
      el.dataset.visited = String(!!p.visited);
    }

    const source = map.getSource(LINE_SOURCE) as { setData: (d: unknown) => void } | undefined;
    source?.setData({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: (ln ?? []).map((p) => [p.lng, p.lat]) },
    });

    if (me) {
      if (!userMarker.current) {
        const el = document.createElement("div");
        el.style.cssText = "width:16px;height:16px;border-radius:50%;background:#3fd0c9;border:3px solid #040b17;box-shadow:0 0 0 6px rgba(63,208,201,.28)";
        userMarker.current = new lib.Marker({ element: el }).setLngLat([me.lng, me.lat]).addTo(map);
      } else userMarker.current.setLngLat([me.lng, me.lat]);
    } else if (userMarker.current) {
      userMarker.current.remove();
      userMarker.current = null;
    }
  };

  useEffect(() => {
    let cancelled = false;
    let failed = false;
    const fail = () => {
      if (failed || cancelled) return;
      failed = true;
      latest.current.onFail();
    };
    if (!config.style || !navigator.onLine) {
      fail();
      return;
    }
    const timer = window.setTimeout(() => !readyRef.current && fail(), 9000);
    const markerStore = markers.current;

    import("maplibre-gl")
      .then((mod) => {
        if (cancelled || !container.current) return;
        const lib = (mod as unknown as { default?: typeof import("maplibre-gl") }).default ?? mod;
        libRef.current = lib;
        // The worker is copied into /public by scripts/copy-map-worker.mjs (see package.json).
        lib.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
        const map = new lib.Map({
          container: container.current,
          style: config.style as never,
          bounds: [ANTALYA_BOUNDS.west, ANTALYA_BOUNDS.south, ANTALYA_BOUNDS.east, ANTALYA_BOUNDS.north],
          fitBoundsOptions: { padding: 28 },
          attributionControl: { compact: true },
          cooperativeGestures: true,
          maxZoom: 18,
          minZoom: 6,
        });
        mapRef.current = map;
        map.addControl(new lib.NavigationControl({ showCompass: false }), "top-right");
        map.on("error", (e) => {
          // Before the first successful load, any error means the provider is unusable.
          if (!readyRef.current) fail();
          else console.warn("[map]", e.error?.message);
        });
        map.on("load", () => {
          if (cancelled) return;
          readyRef.current = true;
          window.clearTimeout(timer);
          map.addSource(LINE_SOURCE, { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [] } } });
          map.addLayer({
            id: LINE_SOURCE,
            type: "line",
            source: LINE_SOURCE,
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": "#3fd0c9", "line-width": 3, "line-dasharray": [2, 2] },
          });
          sync();
        });
      })
      .catch(fail);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      readyRef.current = false;
      markerStore.clear();
      userMarker.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // The map is created once per provider config.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.provider]);

  useEffect(() => {
    sync();
  });

  useEffect(() => {
    const map = mapRef.current;
    const p = points.find((x) => x.id === selectedId);
    if (map && p && readyRef.current) map.easeTo({ center: [p.lng, p.lat], zoom: Math.max(map.getZoom(), 11), duration: 700 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || !line?.length) return;
    const lngs = line.map((p) => p.lng);
    const lats = line.map((p) => p.lat);
    map.fitBounds([Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)], { padding: 60, duration: 700, maxZoom: 15 });
  }, [line]);

  return <div ref={container} className="h-full w-full" role="region" aria-label={label} data-testid="live-map" />;
}
