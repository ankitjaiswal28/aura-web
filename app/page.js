"use client";

import { useEffect, useState } from "react";

import AuraBoot from "@/components/AuraBoot";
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
    <main className="flex min-h-dvh flex-col items-center justify-end px-4 pb-6 text-center">
      <h1 translate="no" className="sr-only">
        AURA
      </h1>
      <AuraBoot status={status} />

      {/* Always mounted, so screen readers announce every status change. */}
      <div role="status" className="max-w-sm wrap-break-word">
        {status === "ok" && <p className="sr-only">Backend connected</p>}
        {status === "error" && (
          <p className="rounded-lg bg-bg p-3 font-mono text-sm text-coral">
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
          className="mt-3 min-h-11 cursor-pointer touch-manipulation rounded-lg border border-edge bg-panel px-6 text-ink transition-colors [-webkit-tap-highlight-color:transparent] hover:border-edge-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue aria-disabled:cursor-wait aria-disabled:text-dim motion-reduce:transition-none"
        >
          {retrying ? "Checking…" : "Retry"}
        </button>
      )}
    </main>
  );
}
