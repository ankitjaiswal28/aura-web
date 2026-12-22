"use client";

import { useEffect, useState } from "react";

import { API_BASE_URL, apiGet } from "@/lib/api";

export default function Home() {
  // "checking" | "ok" | "error" | "retrying"
  const [status, setStatus] = useState("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    apiGet("/health", { signal: controller.signal })
      .then(() => setStatus("ok"))
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [attempt]);

  const retrying = status === "retrying";

  function retry() {
    if (retrying) return;
    setStatus("retrying");
    setAttempt((count) => count + 1);
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <h1 translate="no" className="mb-3 bg-linear-to-r/srgb from-violet to-blue bg-clip-text text-display font-extrabold text-transparent">
        AURA
      </h1>
      <p className="mb-6 text-dim">Personal AI Assistant — Web Dashboard</p>

      {/* Always mounted, so screen readers announce every status change. */}
      <div role="status" className="max-w-sm wrap-break-word">
        {(status === "checking" || retrying) && <p className="text-dim">Checking backend…</p>}
        {status === "ok" && (
          <p className="font-mono text-good">
            Backend connected <span aria-hidden="true">✓</span>
          </p>
        )}
        {status === "error" && (
          <p className="font-mono text-coral">
            Could not reach backend at <span translate="no">{API_BASE_URL}</span>. Make sure
            it’s running (<span translate="no">uvicorn main:app --reload --port 11023</span>) and{" "}
            <span translate="no">NEXT_PUBLIC_API_URL</span> is set correctly.
          </p>
        )}
      </div>

      {(status === "error" || retrying) && (
        <button
          type="button"
          onClick={retry}
          aria-disabled={retrying}
          className="mt-4 min-h-11 cursor-pointer touch-manipulation rounded-lg border border-edge bg-panel px-6 text-ink transition-colors [-webkit-tap-highlight-color:transparent] hover:border-edge-strong active:bg-edge aria-disabled:active:bg-panel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue aria-disabled:cursor-wait aria-disabled:text-dim motion-reduce:transition-none"
        >
          {retrying ? "Checking…" : "Retry"}
        </button>
      )}
    </main>
  );
}
