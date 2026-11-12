"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDistance, haversineMeters } from "@/lib/geo";
import { FallbackMap } from "@/map/FallbackMap";
import { getMapConfig } from "@/map/provider";
import type { LocationCard, RouteGuide } from "@/services/world";
import { useI18n } from "./I18nProvider";

const MapView = dynamic(() => import("@/map/MapView").then((m) => m.MapView), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-2xl bg-navy-800" />,
});

const CATEGORIES = ["ancient-city", "monument", "old-town", "harbor", "museum", "nature"] as const;
type GeoState = { status: "idle" | "asking" | "ready" | "denied" | "unavailable"; pos: { lat: number; lng: number } | null };

export function MapExplorer({ locations, routes }: { locations: LocationCard[]; routes: RouteGuide[] }) {
  const { t, l, locale } = useI18n();
  const config = useMemo(() => getMapConfig(), []);
  const [category, setCategory] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [routeId, setRouteId] = useState<string | null>(null);
  const [mapFailed, setMapFailed] = useState(config.provider === "none");
  const [geo, setGeo] = useState<GeoState>({ status: "idle", pos: null });

  const visible = useMemo(() => {
    const list = category ? locations.filter((x) => x.category === category) : locations;
    if (!geo.pos) return list;
    return [...list].sort((a, b) => haversineMeters(geo.pos!, a) - haversineMeters(geo.pos!, b));
  }, [locations, category, geo.pos]);

  const points = visible.map((x) => ({ id: x.id, lat: x.lat, lng: x.lng, label: l(x.name), visited: x.checkedIn }));
  const route = routes.find((r) => r.id === routeId) ?? null;
  const selected = locations.find((x) => x.id === selectedId) ?? null;

  const locate = () => {
    if (!("geolocation" in navigator)) return setGeo({ status: "unavailable", pos: null });
    setGeo((g) => ({ ...g, status: "asking" }));
    navigator.geolocation.getCurrentPosition(
      (p) => setGeo({ status: "ready", pos: { lat: p.coords.latitude, lng: p.coords.longitude } }),
      (e) => setGeo({ status: e.code === e.PERMISSION_DENIED ? "denied" : "unavailable", pos: null }),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 },
    );
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <section aria-label={t("map.title")} className="lg:sticky lg:top-20 lg:self-start">
        <div className="card relative h-[46dvh] min-h-[300px] overflow-hidden p-0 lg:h-[calc(100dvh-8.5rem)]">
          {mapFailed ? (
            <FallbackMap points={points} selectedId={selectedId} onSelect={setSelectedId} line={route?.stops} userPos={geo.pos} caption={t("map.schematicCaption")} />
          ) : (
            <MapView config={config} points={points} selectedId={selectedId} onSelect={setSelectedId} line={route?.stops} userPos={geo.pos} onFail={() => setMapFailed(true)} label={t("map.title")} />
          )}
          {selected && (
            <div className="absolute inset-x-3 bottom-3 animate-rise rounded-xl border border-[var(--line-strong)] bg-navy-900/95 p-3 backdrop-blur">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-xl font-semibold leading-tight">{l(selected.name)}</p>
                  <p className="muted mt-0.5 line-clamp-2 text-sm">{l(selected.summary)}</p>
                </div>
                <button type="button" className="chip cursor-pointer" onClick={() => setSelectedId(null)} aria-label={t("common.close")}>
                  ✕
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {geo.pos && <span className="chip chip-on">{formatDistance(haversineMeters(geo.pos, selected), locale)}</span>}
                <Link href={`/locations/${selected.id}`} className="btn btn-gold !min-h-9 !py-1.5 text-sm">
                  {t("map.openLocation")}
                </Link>
              </div>
            </div>
          )}
        </div>
        <p className="muted mt-2 text-xs" role="status">
          {mapFailed ? t("map.schematicNote") : config.attribution}
        </p>
      </section>

      <section className="space-y-5">
        <div>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("map.filter")}>
            <button type="button" className={`chip cursor-pointer ${category === null ? "chip-on" : ""}`} aria-pressed={category === null} onClick={() => setCategory(null)}>
              {t("map.all")}
            </button>
            {CATEGORIES.filter((c) => locations.some((x) => x.category === c)).map((c) => (
              <button key={c} type="button" className={`chip cursor-pointer ${category === c ? "chip-on" : ""}`} aria-pressed={category === c} onClick={() => setCategory(c)}>
                {t(`category.${c}`)}
              </button>
            ))}
          </div>

          <div className="card mt-3 flex flex-wrap items-center justify-between gap-3 p-3">
            <p className="muted min-w-0 flex-1 text-sm" role="status">
              {geo.status === "ready" && t("geo.ready")}
              {geo.status === "idle" && t("geo.pitch")}
              {geo.status === "asking" && t("geo.asking")}
              {geo.status === "denied" && t("geo.denied")}
              {geo.status === "unavailable" && t("geo.unavailable")}
            </p>
            {geo.status === "ready" ? (
              <button type="button" className="btn btn-ghost !min-h-9 text-sm" onClick={() => setGeo({ status: "idle", pos: null })}>
                {t("geo.stop")}
              </button>
            ) : (
              <button type="button" className="btn btn-turq !min-h-9 text-sm" onClick={locate} disabled={geo.status === "asking"}>
                {t("geo.show")}
              </button>
            )}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="card p-6 text-center">
            <p className="font-display text-xl">{t("map.emptyTitle")}</p>
            <p className="muted mt-1 text-sm">{t("map.emptyBody")}</p>
          </div>
        ) : (
          <ul className="space-y-3" aria-label={t("map.listLabel")}>
            {visible.map((x) => (
              <li key={x.id}>
                <article className={`card p-4 transition-colors ${selectedId === x.id ? "!border-turq-400" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-semibold leading-tight">
                        <Link href={`/locations/${x.id}`} className="hover:text-gold-300">
                          {l(x.name)}
                        </Link>
                      </h3>
                      <p className="muted mt-1 text-sm">{l(x.summary)}</p>
                    </div>
                    {geo.pos && <span className="chip chip-on shrink-0">{formatDistance(haversineMeters(geo.pos, x), locale)}</span>}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="chip">{t(`category.${x.category}`)}</span>
                    <span className="chip">{x.district}</span>
                    {x.missionCount > 0 && <span className="chip chip-gold">{t("map.missionCount", { n: x.missionCount })}</span>}
                    {x.checkedIn && <span className="chip chip-on">{t("location.visited")}</span>}
                    {x.closed && <span className="chip chip-warn">{t("location.closedChip")}</span>}
                    <button type="button" className="chip ml-auto cursor-pointer hover:!border-gold-300" onClick={() => setSelectedId(x.id)}>
                      {t("map.showOnMap")}
                    </button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}

        {routes.length > 0 && (
          <section aria-labelledby="routes-h">
            <h2 id="routes-h" className="font-display text-2xl font-semibold">
              {t("routes.title")}
            </h2>
            <p className="muted mt-1 text-sm">{t("routes.note")}</p>
            <ul className="mt-3 space-y-3">
              {routes.map((r) => (
                <li key={r.id} className={`card p-4 ${routeId === r.id ? "!border-turq-400" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold">{l(r.name)}</h3>
                    <span className="chip shrink-0">{t(`routes.mode.${r.mode}`)}</span>
                  </div>
                  <p className="muted mt-1 text-sm">{l(r.description)}</p>
                  <ol className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    {r.stops.map((s, i) => (
                      <li key={s.id} className="flex items-center gap-2">
                        {i > 0 && <span aria-hidden="true" className="text-gold-400">→</span>}
                        <Link href={`/locations/${s.id}`} className="underline decoration-[var(--line-strong)] hover:text-gold-300">
                          {l(s.name)}
                        </Link>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-2 text-sm text-turq-300">{l(r.safetyNote)}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="chip">{t("routes.straightLine", { d: formatDistance(r.straightLineM, locale) })}</span>
                    <button type="button" className="btn btn-ghost ml-auto !min-h-9 text-sm" aria-pressed={routeId === r.id} onClick={() => setRouteId(routeId === r.id ? null : r.id)}>
                      {routeId === r.id ? t("routes.hide") : t("routes.show")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </section>
    </div>
  );
}
