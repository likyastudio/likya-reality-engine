import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="wrap pt-8 sm:pt-12">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="mt-2 text-4xl font-semibold leading-[1.05] sm:text-5xl">{title}</h1>
      {lead && <p className="muted mt-3 max-w-2xl text-base sm:text-lg">{lead}</p>}
      {children}
    </header>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: { href: string; label: string } }) {
  return (
    <div className="card mx-auto max-w-xl p-8 text-center">
      <svg viewBox="0 0 64 64" width="56" height="56" className="mx-auto text-gold-300" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="32" cy="32" r="22" />
        <path d="M32 14v6M32 44v6M14 32h6M44 32h6M39 25l-4.5 9.5L25 39l4.5-9.5z" />
      </svg>
      <h2 className="mt-4 text-2xl font-semibold">{title}</h2>
      <p className="muted mt-2">{body}</p>
      {action && (
        <Link href={action.href} className="btn btn-gold mt-5">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="card px-4 py-3">
      <p className="font-display text-3xl font-semibold text-gold-300">{value}</p>
      <p className="muted text-xs uppercase tracking-wider">{label}</p>
    </div>
  );
}

export function Difficulty({ level, label }: { level: number; label: string }) {
  return (
    <span className="chip" aria-label={label} title={label}>
      {[1, 2, 3].map((i) => (
        <span key={i} aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${i <= level ? "bg-gold-300" : "bg-white/20"}`} />
      ))}
    </span>
  );
}

/** Marks content as verified history or as fiction. Used wherever the two could be confused. */
export function TruthBadge({ kind, label }: { kind: "fact" | "fiction"; label: string }) {
  return (
    <span className={`chip ${kind === "fact" ? "chip-fact" : "chip-fiction"}`}>
      <span aria-hidden="true">{kind === "fact" ? "◆" : "✦"}</span>
      {label}
    </span>
  );
}
