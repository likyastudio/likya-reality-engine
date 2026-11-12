import Link from "next/link";
import { activeProviderName } from "@/ai";
import { Stat } from "@/components/ui";
import { requireStaff } from "@/lib/server";
import { getMapConfig } from "@/map/provider";
import { countsForDashboard } from "@/services/admin";
import { getAnalyticsSummary, type Suppressed } from "@/services/analytics";

export default async function AdminDashboard() {
  const { t, l } = await requireStaff("/admin");
  const [counts, a] = await Promise.all([countsForDashboard(), getAnalyticsSummary()]);
  const show = (s: Suppressed) => (s.suppressed ? `< ${a.minCohort}` : String(s.value ?? 0));
  const maxDaily = Math.max(1, ...a.daily.map((d) => d.activePlayers.value ?? 0));

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-semibold">{t("admin.dashboard")}</h1>
        <p className="muted mt-1 text-sm">{t("admin.dashboardLead", { k: a.minCohort })}</p>
      </header>

      <section aria-label={t("admin.content")} className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat value={counts.locations} label={t("admin.resource.locations")} />
        <Stat value={`${counts.missions - counts.draftMissions} / ${counts.missions}`} label={t("admin.publishedMissions")} />
        <Stat value={counts.scenes} label={t("admin.resource.scenes")} />
        <Stat value={`${counts.facts} / ${counts.sources}`} label={t("admin.factsSources")} />
      </section>
      {counts.indirectFacts > 0 && (
        <p className="card border-gold-400/50 px-4 py-3 text-sm">
          {t("admin.indirectNotice", { n: counts.indirectFacts })} <Link href="/admin/sources" className="text-gold-300 underline">{t("admin.resource.sources")}</Link>
        </p>
      )}

      <section aria-labelledby="eng-h">
        <h2 id="eng-h" className="text-2xl font-semibold">{t("admin.engagement")}</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">
          <Stat value={show(a.totals.players)} label={t("admin.players")} />
          <Stat value={show(a.totals.registered)} label={t("admin.registered")} />
          <Stat value={show(a.totals.activeLast7Days)} label={t("admin.active7")} />
          <Stat value={a.retention.day1 === null ? "—" : `${a.retention.day1}%`} label={t("admin.retentionD1")} />
          <Stat value={a.retention.day7 === null ? "—" : `${a.retention.day7}%`} label={t("admin.retentionD7")} />
        </div>
        <div className="card mt-4 p-4">
          <h3 className="text-lg font-semibold">{t("admin.dailyActive")}</h3>
          <ol className="mt-3 flex h-28 items-end gap-1.5" aria-label={t("admin.dailyActive")}>
            {a.daily.map((d) => (
              <li key={d.day} className="flex h-full flex-1 flex-col justify-end" title={`${d.day}: ${show(d.activePlayers)}`}>
                <div className="rounded-t bg-gradient-to-t from-turq-700 to-turq-400" style={{ height: `${Math.max(3, ((d.activePlayers.value ?? 0) / maxDaily) * 100)}%`, opacity: d.activePlayers.suppressed ? 0.35 : 1 }} />
                <span className="sr-only">{d.day}: {show(d.activePlayers)}</span>
              </li>
            ))}
          </ol>
          <p className="muted mt-2 flex justify-between text-xs"><span>{a.daily[0]?.day}</span><span>{a.daily[a.daily.length - 1]?.day}</span></p>
        </div>
      </section>

      <section aria-labelledby="mis-h">
        <h2 id="mis-h" className="text-2xl font-semibold">{t("admin.missionCompletion")}</h2>
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="muted border-b border-[var(--line)] text-xs uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-4 py-3">{t("admin.resource.missions")}</th>
                <th scope="col" className="px-4 py-3">{t("admin.started")}</th>
                <th scope="col" className="px-4 py-3">{t("admin.completedCol")}</th>
                <th scope="col" className="px-4 py-3">{t("admin.rate")}</th>
                <th scope="col" className="px-4 py-3">{t("admin.endingsCol")}</th>
              </tr>
            </thead>
            <tbody>
              {a.missions.map((m) => (
                <tr key={m.id} className="border-b border-[var(--line)] last:border-0">
                  <th scope="row" className="px-4 py-3 font-semibold"><Link href={`/admin/missions/${m.id}`} className="hover:text-gold-300">{l(m.title)}</Link></th>
                  <td className="px-4 py-3">{show(m.started)}</td>
                  <td className="px-4 py-3">{show(m.completed)}</td>
                  <td className="px-4 py-3">{m.completionRate === null ? "—" : `${m.completionRate}%`}</td>
                  <td className="muted px-4 py-3">{m.endings.map((e) => `${e.key}: ${show(e.count)}`).join(" · ") || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="loc-h">
        <h2 id="loc-h" className="text-2xl font-semibold">{t("admin.popularLocations")}</h2>
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="muted border-b border-[var(--line)] text-xs uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-4 py-3">{t("admin.resource.locations")}</th>
                <th scope="col" className="px-4 py-3">{t("admin.views")}</th>
                <th scope="col" className="px-4 py-3">{t("admin.checkInsCol")}</th>
                <th scope="col" className="px-4 py-3">{t("admin.saves")}</th>
              </tr>
            </thead>
            <tbody>
              {[...a.locations].sort((x, y) => (y.views.value ?? 0) - (x.views.value ?? 0)).map((loc) => (
                <tr key={loc.id} className="border-b border-[var(--line)] last:border-0">
                  <th scope="row" className="px-4 py-3 font-semibold">{l(loc.name)}</th>
                  <td className="px-4 py-3">{show(loc.views)}</td>
                  <td className="px-4 py-3">{show(loc.checkIns)}</td>
                  <td className="px-4 py-3">{show(loc.saves)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card p-4 text-sm" aria-labelledby="sys-h">
        <h2 id="sys-h" className="text-lg font-semibold">{t("admin.system")}</h2>
        <p className="muted mt-1">AI: {activeProviderName()} · Map: {getMapConfig().provider}</p>
      </section>
    </div>
  );
}
