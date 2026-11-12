"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ADMIN_CONFIG, type AdminField } from "@/lib/admin-fields";
import { api, ApiError } from "@/lib/client";
import type { AdminResource } from "@/lib/validation";
import { useI18n } from "../I18nProvider";
import { useToast } from "../Toaster";

type Values = Record<string, unknown>;
type LVal = { tr: string; en: string };
interface Revision {
  id: string;
  action: string;
  createdAt: number;
  author: string;
  restorable: boolean;
}

function describe(e: unknown): string[] {
  if (!(e instanceof ApiError)) return ["Unexpected error."];
  if (e.code === "validation_error" && Array.isArray(e.details)) return (e.details as { path: string; message: string }[]).map((d) => `${d.path || "record"}: ${d.message}`);
  const errors = (e.details as { errors?: string[] } | undefined)?.errors;
  return [e.message, ...(errors ?? [])];
}

function FieldInput({ field, value, onChange, locked, jsonText, setJsonText }: { field: AdminField; value: unknown; onChange: (v: unknown) => void; locked: boolean; jsonText: string; setJsonText: (s: string) => void }) {
  const id = `f-${field.name}`;
  const help = field.help ? <p id={`${id}-help`} className="muted mt-1 text-xs">{field.help}</p> : null;
  const described = field.help ? `${id}-help` : undefined;
  const lv = (value as LVal | null) ?? { tr: "", en: "" };

  switch (field.type) {
    case "bool":
      return (
        <div>
          <label className="flex cursor-pointer items-center gap-3">
            <input id={id} type="checkbox" className="h-5 w-5 accent-[#3fd0c9]" checked={!!value} onChange={(e) => onChange(e.target.checked)} aria-describedby={described} />
            <span className="font-semibold">{field.name}</span>
          </label>
          {help}
        </div>
      );
    case "select":
      return (
        <div>
          <label htmlFor={id} className="label">{field.name}</label>
          <select id={id} className="field" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} disabled={locked} aria-describedby={described}>
            {field.options!.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
          {help}
        </div>
      );
    case "number":
      return (
        <div>
          <label htmlFor={id} className="label">{field.name}</label>
          <input id={id} type="number" step="any" className="field" value={value === null || value === undefined ? "" : String(value)} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} aria-describedby={described} />
          {help}
        </div>
      );
    case "textarea":
      return (
        <div className="md:col-span-2">
          <label htmlFor={id} className="label">{field.name}</label>
          <textarea id={id} className="field min-h-28" value={String(value ?? "")} onChange={(e) => onChange(e.target.value === "" && field.nullable ? null : e.target.value)} aria-describedby={described} />
          {help}
        </div>
      );
    case "list":
      return (
        <div>
          <label htmlFor={id} className="label">{field.name}</label>
          <input id={id} className="field" value={((value as string[]) ?? []).join(", ")} onChange={(e) => onChange(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} aria-describedby={described} />
          <p className="muted mt-1 text-xs">Comma-separated. {field.help}</p>
        </div>
      );
    case "l10n":
    case "l10nLong": {
      const Tag = field.type === "l10n" ? "input" : "textarea";
      const set = (code: "tr" | "en", text: string) => {
        const next = { ...lv, [code]: text };
        onChange(field.nullable && !next.tr && !next.en ? null : next);
      };
      return (
        <fieldset className="md:col-span-2">
          <legend className="label">{field.name}</legend>
          <div className="grid gap-3 md:grid-cols-2">
            {(["tr", "en"] as const).map((code) => (
              <div key={code}>
                <label htmlFor={`${id}-${code}`} className="eyebrow">{code === "tr" ? "Türkçe" : "English"}</label>
                <Tag id={`${id}-${code}`} lang={code} className={`field mt-1 ${field.type === "l10nLong" ? "min-h-28" : ""}`} value={lv[code]} onChange={(e) => set(code, e.target.value)} aria-describedby={described} />
              </div>
            ))}
          </div>
          {help}
        </fieldset>
      );
    }
    case "json":
      return (
        <div className="md:col-span-2">
          <label htmlFor={id} className="label">{field.name} <span className="muted font-normal">(JSON)</span></label>
          <textarea id={id} className="field min-h-36 font-mono !text-sm" spellCheck={false} value={jsonText} onChange={(e) => setJsonText(e.target.value)} aria-describedby={described} />
          {help}
        </div>
      );
    default:
      return (
        <div>
          <label htmlFor={id} className="label">{field.name}</label>
          <input id={id} className="field" value={String(value ?? "")} onChange={(e) => onChange(e.target.value === "" && field.nullable ? null : e.target.value)} disabled={locked} aria-describedby={described} />
          {help}
        </div>
      );
  }
}

export function ResourceEditor({ resource, recordId, initial, canDelete, status }: { resource: AdminResource; recordId: string | null; initial: Values; canDelete: boolean; status: string | null }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const config = ADMIN_CONFIG[resource];
  const jsonFields = config.fields.filter((f) => f.type === "json");
  const [values, setValues] = useState<Values>(initial);
  const [jsonText, setJsonText] = useState<Record<string, string>>(() => Object.fromEntries(jsonFields.map((f) => [f.name, JSON.stringify(initial[f.name] ?? null, null, 2)])));
  const [busy, setBusy] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [revisions, setRevisions] = useState<Revision[] | null>(null);
  const [report, setReport] = useState<{ ok: boolean; errors: string[]; warnings: string[]; stats: { scenes: number; decisionPoints: number; evidence: number; endings: string[]; statesExplored: number } } | null>(null);
  const [qr, setQr] = useState<{ url: string; svg: string } | null>(null);
  const base = `/api/admin/${resource}`;
  const encId = recordId ? encodeURIComponent(recordId) : null;
  const fmt = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", { dateStyle: "medium", timeStyle: "short" });

  useEffect(() => {
    if (!encId) return;
    let alive = true;
    api<{ revisions: Revision[] }>(`${base}/${encId}/revisions`).then((d) => alive && setRevisions(d.revisions)).catch(() => alive && setRevisions([]));
    return () => {
      alive = false;
    };
  }, [base, encId]);

  const act = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setProblems([]);
    try {
      await fn();
    } catch (e) {
      setProblems(describe(e));
    } finally {
      setBusy(null);
    }
  };

  const save = () =>
    act("save", async () => {
      const body: Values = { ...values };
      for (const f of jsonFields) {
        try {
          body[f.name] = JSON.parse(jsonText[f.name] || "null");
        } catch {
          throw new ApiError(400, "invalid_json", `${f.name}: invalid JSON`);
        }
      }
      const res = await api<{ record: { _id: string } }>(encId ? `${base}/${encId}` : base, { method: encId ? "PUT" : "POST", body });
      toast({ title: t("settings.saved"), tone: "success" });
      if (!encId) router.replace(`/admin/${resource}/${encodeURIComponent(res.record._id)}`);
      router.refresh();
    });

  const setStatus = (next: "draft" | "published") =>
    act("status", async () => {
      await api(`${base}/${encId}/status`, { body: { status: next } });
      toast({ title: next === "published" ? t("admin.published") : t("admin.unpublished"), tone: "success" });
      router.refresh();
    });

  const remove = () =>
    act("delete", async () => {
      if (!window.confirm(t("admin.confirmDelete"))) return;
      await api(`${base}/${encId}`, { method: "DELETE" });
      router.replace(`/admin/${resource}`);
      router.refresh();
    });

  const restore = (revId: string) =>
    act("restore", async () => {
      await api(`/api/admin/revisions/${revId}/restore`, { method: "POST" });
      toast({ title: t("admin.restored"), tone: "success" });
      window.location.reload();
    });

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <form
        className="card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {config.fields.map((f) => (
            <FieldInput
              key={f.name}
              field={f}
              value={values[f.name]}
              locked={!!f.lockOnEdit && !!recordId}
              onChange={(v) => setValues((old) => ({ ...old, [f.name]: v }))}
              jsonText={jsonText[f.name] ?? ""}
              setJsonText={(s) => setJsonText((old) => ({ ...old, [f.name]: s }))}
            />
          ))}
        </div>
        {problems.length > 0 && (
          <div role="alert" className="mt-4 rounded-xl border border-ember-400/60 bg-ember-400/10 p-4 text-sm">
            <ul className="list-disc space-y-1 pl-5">
              {problems.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="submit" className="btn btn-gold" disabled={busy !== null} data-testid="admin-save">
            {busy === "save" ? t("common.working") : t("common.save")}
          </button>
          {recordId && config.hasStatus && status && (
            <button type="button" className="btn btn-ghost" disabled={busy !== null} onClick={() => setStatus(status === "published" ? "draft" : "published")} data-testid="admin-status">
              {status === "published" ? t("admin.unpublish") : t("admin.publish")}
            </button>
          )}
          {recordId && canDelete && (
            <button type="button" className="btn btn-danger ml-auto" disabled={busy !== null} onClick={remove}>{t("admin.delete")}</button>
          )}
        </div>
      </form>

      {recordId && (
        <aside className="space-y-6">
          {resource === "missions" && (
            <section className="card p-5" aria-labelledby="val-h">
              <h2 id="val-h" className="text-xl font-semibold">{t("admin.storyGraph")}</h2>
              <p className="muted mt-1 text-sm">{t("admin.storyGraphHelp")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn btn-turq" disabled={busy !== null} onClick={() => act("validate", async () => setReport((await api<{ report: NonNullable<typeof report> }>(`${base}/${encId}/validate`)).report))} data-testid="admin-validate">
                  {t("admin.validate")}
                </button>
                <a className="btn btn-ghost" href={`/admin/scenes?missionId=${encId}`}>{t("admin.resource.scenes")}</a>
                <a className="btn btn-ghost" href={`/admin/evidence?missionId=${encId}`}>{t("admin.resource.evidence")}</a>
              </div>
              {report && (
                <div className="mt-3 text-sm" role="status" data-testid="graph-report" data-ok={report.ok}>
                  <p className={report.ok ? "text-turq-300" : "text-[#ffc5b5]"}>{report.ok ? t("admin.graphOk") : t("admin.graphBad")}</p>
                  <p className="muted mt-1">
                    {report.stats.scenes} scenes · {report.stats.decisionPoints} decisions · {report.stats.evidence} clues · {report.stats.endings.length} endings · {report.stats.statesExplored} states
                  </p>
                  {[...report.errors, ...report.warnings].length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                      {report.errors.map((e, i) => <li key={`e${i}`} className="text-[#ffc5b5]">{e}</li>)}
                      {report.warnings.map((w, i) => <li key={`w${i}`} className="muted">{w}</li>)}
                    </ul>
                  )}
                </div>
              )}
            </section>
          )}

          {resource === "locations" && !!values.qrEnabled && (
            <section className="card p-5" aria-labelledby="qr-h">
              <h2 id="qr-h" className="text-xl font-semibold">{t("admin.qrTitle")}</h2>
              <p className="muted mt-1 text-sm">{t("admin.qrHelp")}</p>
              <button type="button" className="btn btn-ghost mt-3" disabled={busy !== null} onClick={() => act("qr", async () => setQr(await api<{ url: string; svg: string }>(`${base}/${encId}/qr`)))}>
                {t("admin.qrShow")}
              </button>
              {qr && (
                <div className="mt-3">
                  <div className="mx-auto max-w-56 rounded-xl bg-white p-2" dangerouslySetInnerHTML={{ __html: qr.svg }} />
                  <p className="muted mt-2 break-all text-xs">{qr.url}</p>
                  <button type="button" className="btn btn-ghost mt-2 text-sm" onClick={() => window.print()}>{t("admin.print")}</button>
                </div>
              )}
            </section>
          )}

          <section className="card p-5" aria-labelledby="rev-h">
            <h2 id="rev-h" className="text-xl font-semibold">{t("admin.revisions")}</h2>
            {revisions === null ? (
              <p className="muted mt-2 text-sm">{t("common.loading")}</p>
            ) : revisions.length === 0 ? (
              <p className="muted mt-2 text-sm">{t("admin.noRevisions")}</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {revisions.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2">
                    <span>
                      <span className="chip mr-2">{r.action}</span>
                      <span className="muted">{fmt.format(r.createdAt)} · {r.author}</span>
                    </span>
                    {r.restorable && (
                      <button type="button" className="text-gold-300 underline" disabled={busy !== null} onClick={() => restore(r.id)}>{t("admin.restore")}</button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      )}
    </div>
  );
}
