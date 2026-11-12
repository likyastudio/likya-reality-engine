export default function Loading() {
  return (
    <div className="wrap pt-12" role="status" aria-live="polite">
      <span className="sr-only">Yükleniyor… / Loading…</span>
      <div className="h-3 w-28 animate-pulse rounded-full bg-gold-300/30" />
      <div className="mt-4 h-11 w-3/4 max-w-xl animate-pulse rounded-xl bg-white/10" />
      <div className="mt-3 h-5 w-2/3 max-w-lg animate-pulse rounded-lg bg-white/5" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card h-64 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
