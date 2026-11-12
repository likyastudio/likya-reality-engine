"use client";

import Link from "next/link";
import { useEffect } from "react";

/**
 * Route-level error boundary. It renders without the i18n context on purpose,
 * so it still works when the failure is in the layout's data loading.
 */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const tr = typeof document !== "undefined" ? document.documentElement.lang !== "en" : true;
  return (
    <div className="wrap pt-16">
      <div className="card mx-auto max-w-xl p-8 text-center" role="alert">
        <h1 className="text-3xl font-semibold">{tr ? "Bir şeyler ters gitti" : "Something went wrong"}</h1>
        <p className="muted mt-2">
          {tr
            ? "İlerlemen kaydedildi. Sayfayı yeniden deneyebilir ya da ana sayfaya dönebilirsin."
            : "Your progress is saved. You can try this page again or go back home."}
        </p>
        {error.digest && <p className="muted mt-2 text-xs">Ref: {error.digest}</p>}
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn btn-gold" onClick={reset}>
            {tr ? "Yeniden dene" : "Try again"}
          </button>
          <Link href="/" className="btn btn-ghost">
            {tr ? "Ana sayfa" : "Home"}
          </Link>
        </div>
      </div>
    </div>
  );
}
