"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, errorCode } from "@/lib/client";
import type { DialogueLine } from "@/services/dialogue";
import type { ChoiceResult, EvidenceView, RunView } from "@/services/missions";
import { useI18n } from "./I18nProvider";
import { SceneArt } from "./SceneArt";
import { useToast } from "./Toaster";

const KIND_ICON: Record<string, string> = { object: "◈", document: "▤", testimony: "❝", observation: "◉", photo: "▣" };
const TONE_STYLE: Record<string, string> = {
  triumph: "border-gold-300 text-gold-300",
  bittersweet: "border-turq-400 text-turq-300",
  shadow: "border-[#b7a6d9] text-[#cdbfe8]",
};

function EvidenceList({ items, total, fresh }: { items: EvidenceView[]; total: number; fresh: string[] }) {
  const { t, l } = useI18n();
  if (items.length === 0) return <p className="muted text-sm">{t("play.noClues")}</p>;
  return (
    <>
      <p className="muted text-sm">{t("play.clueCount", { n: items.length, total })}</p>
      <ul className="mt-3 space-y-2.5">
        {items.map((e) => (
          <li key={e.id} className={`rounded-xl border p-3 ${fresh.includes(e.id) ? "animate-rise border-gold-300" : "border-[var(--line)]"}`}>
            <p className="flex items-center gap-2 font-semibold">
              <span aria-hidden="true" className="text-gold-300">{KIND_ICON[e.kind]}</span>
              {l(e.name)}
              {fresh.includes(e.id) && <span className="chip chip-gold ml-auto !py-0 text-[0.65rem]">{t("play.new")}</span>}
            </p>
            <p className="muted mt-1 text-sm">{l(e.description)}</p>
            <p className="mt-1.5 text-[0.7rem] uppercase tracking-wider text-[var(--ink-soft)]">
              {t(`kind.${e.kind}`)}
              {e.factId && <span className="ml-2 text-turq-300">· {t("play.basedOnFact")}</span>}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

function AskPanel({ missionId, speakerName, sceneKey }: { missionId: string; speakerName: string; sceneKey: string }) {
  const { t, err } = useI18n();
  const [lines, setLines] = useState<DialogueLine[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    api<{ messages: DialogueLine[] }>(`/api/missions/${missionId}/dialogue`)
      .then((d) => alive && setLines(d.messages))
      .catch(() => undefined)
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [missionId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [lines.length]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    setBusy(true);
    setError(null);
    setLines((ls) => [...ls, { id: `local-${Date.now()}`, characterId: "", speaker: "player", body: message, createdAt: Date.now() }]);
    setText("");
    try {
      const res = await api<{ reply: DialogueLine }>(`/api/missions/${missionId}/dialogue`, { body: { message } });
      setLines((ls) => [...ls, res.reply]);
    } catch (e2) {
      setError(err(errorCode(e2)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid="ask-panel" key={sceneKey}>
      <p className="muted text-sm">{t("play.askNote", { name: speakerName })}</p>
      <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1" aria-live="polite" aria-label={t("play.conversation")}>
        {loaded && lines.length === 0 && <p className="muted rounded-xl border border-dashed border-[var(--line)] p-3 text-sm">{t("play.askEmpty")}</p>}
        {lines.map((line) => (
          <p
            key={line.id}
            className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-sm ${line.speaker === "player" ? "ml-auto bg-turq-700/50" : "border border-[var(--line)] bg-navy-900/70"}`}
          >
            <span className="sr-only">{line.speaker === "player" ? t("play.you") : speakerName}: </span>
            {line.body}
          </p>
        ))}
        {busy && <p className="muted text-sm">{t("play.thinking", { name: speakerName })}</p>}
        <div ref={endRef} />
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-[#ffc5b5]">{error}</p>}
      <form onSubmit={send} className="mt-3 flex gap-2">
        <label htmlFor="ask-input" className="sr-only">{t("play.askPlaceholder", { name: speakerName })}</label>
        <input id="ask-input" className="field" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder={t("play.askPlaceholder", { name: speakerName })} autoComplete="off" />
        <button type="submit" className="btn btn-turq shrink-0" disabled={busy || !text.trim()}>{t("play.send")}</button>
      </form>
    </div>
  );
}

export function StoryPlayer({ initial }: { initial: RunView }) {
  const { t, l, err } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [run, setRun] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string[]>([]);
  const [tab, setTab] = useState<"clues" | "ask">("clues");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const scene = run.scene;
  const ended = scene.kind === "ending";

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Move focus to the new scene so keyboard and screen-reader users follow the story.
    headingRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [scene.key, run.attempt]);

  const choose = async (choiceKey: string) => {
    setBusy(choiceKey);
    setError(null);
    try {
      const res = await api<ChoiceResult>(`/api/missions/${run.missionId}/choose`, { body: { choiceKey } });
      setRun(res.run);
      setFresh(res.gained.map((g) => g.id));
      for (const g of res.gained) toast({ title: t("play.newClue"), body: l(g.name), tone: "gold" });
      for (const a of res.newAchievements) toast({ title: t("achievement.earned"), body: l(a.title), tone: "gold" });
      if (res.ended) router.refresh();
    } catch (e) {
      setError(err(errorCode(e)));
    } finally {
      setBusy(null);
    }
  };

  const restart = async () => {
    setBusy("restart");
    setError(null);
    try {
      const res = await api<{ run: RunView }>(`/api/missions/${run.missionId}/start`, { body: { restart: true } });
      setRun(res.run);
      setFresh([]);
      setTab("clues");
    } catch (e) {
      setError(err(errorCode(e)));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="wrap grid gap-6 pt-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" data-testid="story-player" data-scene={scene.key}>
      <section aria-labelledby="scene-h">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <Link href={`/missions/${run.missionId}`} className="text-gold-300 hover:underline">← {l(run.missionTitle)}</Link>
          <span className="muted">{t("mission.chapter", { n: run.chapter })} · {t("play.score", { n: run.score })}</span>
        </div>

        <div className="card relative mt-3 overflow-hidden">
          <SceneArt motif={ended ? "compass" : run.artMotif} seed={scene.key.length + run.step} rounded={false} className="aspect-[5/2] w-full" />
          <div className="absolute inset-x-0 top-0 h-full max-h-40 bg-gradient-to-b from-transparent to-transparent" />
          <div key={`${scene.key}-${run.attempt}`} className="animate-fade p-5 sm:p-7">
            {ended && scene.ending && (
              <p className={`mb-3 inline-block rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${TONE_STYLE[scene.ending.tone]}`} data-testid="ending-tone" data-tone={scene.ending.tone}>
                {t("play.ending")} · {t(`tone.${scene.ending.tone}`)}
              </p>
            )}
            {!ended && <p className="eyebrow">{t(`scene.${scene.kind}`)}</p>}
            <h1 id="scene-h" ref={headingRef} tabIndex={-1} className="mt-1 text-4xl font-semibold leading-tight outline-none sm:text-5xl">
              {l(scene.title)}
            </h1>
            {scene.character && (
              <p className="mt-3 flex items-center gap-2 text-sm">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: scene.character.accent }} />
                <span className="font-semibold" style={{ color: scene.character.accent }}>{scene.character.name}</span>
                <span className="muted">· {l(scene.character.role)}</span>
              </p>
            )}
            <p className="story-body mt-4 whitespace-pre-line">{l(scene.body)}</p>

            {error && <p role="alert" className="mt-4 rounded-xl border border-ember-400/60 bg-ember-400/10 px-4 py-3 text-sm">{error}</p>}

            {!ended ? (
              <ul className="mt-6 space-y-3" aria-label={t("play.choices")}>
                {scene.choices.map((c) => (
                  <li key={c.key}>
                    <button
                      type="button"
                      className={`w-full rounded-xl border px-4 py-3.5 text-left text-base font-medium transition-colors ${
                        c.locked ? "cursor-not-allowed border-dashed border-[var(--line)] text-[var(--ink-soft)]" : "border-[var(--line-strong)] hover:border-gold-300 hover:bg-gold-300/8"
                      }`}
                      disabled={c.locked || busy !== null}
                      aria-disabled={c.locked}
                      onClick={() => choose(c.key)}
                      data-testid="choice"
                      data-choice={c.key}
                      data-locked={c.locked}
                    >
                      <span className="flex items-start gap-3">
                        <span aria-hidden="true" className="mt-0.5 text-gold-300">{c.locked ? "⌁" : busy === c.key ? "…" : "›"}</span>
                        <span>
                          {l(c.label)}
                          {c.locked && <span className="mt-1 block text-sm font-normal text-gold-300/90">{c.lockedHint ? l(c.lockedHint) : t("play.locked")}</span>}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6 space-y-4" data-testid="ending-panel">
                <hr className="rule" />
                <p className="muted text-sm">{t("play.endingNote", { n: run.evidence.length, total: run.totalEvidence, score: run.score })}</p>
                <div className="flex flex-wrap gap-3">
                  <button type="button" className="btn btn-gold" onClick={restart} disabled={busy !== null} data-testid="replay">
                    {busy === "restart" ? t("common.working") : t("play.tryAnother")}
                  </button>
                  <Link href="/missions" className="btn btn-ghost">{t("play.backToMissions")}</Link>
                  <Link href="/journal" className="btn btn-ghost">{t("nav.journal")}</Link>
                </div>
              </div>
            )}
          </div>
        </div>
        <p className="muted mt-3 text-xs">{t("play.fictionNote")}</p>
      </section>

      <aside aria-label={t("play.sidebar")}>
        <div className="card p-4 lg:sticky lg:top-20">
          <div role="tablist" aria-label={t("play.sidebar")} className="grid grid-cols-2 gap-1 rounded-full border border-[var(--line)] p-1">
            {(["clues", "ask"] as const).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`tab-${key}`}
                aria-selected={tab === key}
                aria-controls={`panel-${key}`}
                className={`min-h-10 rounded-full text-sm font-semibold ${tab === key ? "bg-gold-300 text-[#1b1407]" : "text-[var(--ink-soft)]"}`}
                onClick={() => setTab(key)}
              >
                {key === "clues" ? t("play.cluesTab", { n: run.evidence.length }) : t("play.askTab", { name: run.speaker?.name.split(" ").slice(-1)[0] ?? "" })}
              </button>
            ))}
          </div>
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mt-4">
            {tab === "clues" ? (
              <EvidenceList items={run.evidence} total={run.totalEvidence} fresh={fresh} />
            ) : run.speaker ? (
              <AskPanel missionId={run.missionId} speakerName={run.speaker.name} sceneKey={scene.key} />
            ) : (
              <p className="muted text-sm">{t("play.noSpeaker")}</p>
            )}
          </div>
          {!run.checkedIn && !ended && (
            <p className="muted mt-4 border-t border-[var(--line)] pt-3 text-xs">
              {t("play.fieldTip")}{" "}
              <Link href={`/locations/${run.locationId}`} className="text-turq-300 underline">{t("mission.goLocation")}</Link>
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
