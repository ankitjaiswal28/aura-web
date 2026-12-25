"use client";

import { useEffect, useState } from "react";

import AuraBoot from "@/components/AuraBoot";
import { API_BASE_URL, apiGet } from "@/lib/api";
import { statusLabel } from "@/lib/boot";
import { clockLabel, dateLabel, greetingFor } from "@/lib/home";

export default function Home() {
  // "checking" | "ok" | "error" | "retrying"
  const [status, setStatus] = useState("checking");
  const [attempt, setAttempt] = useState(0);

  // True once the opening has settled into the home screen.
  const [home, setHome] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(timer);
  }, []);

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

  const offline = status === "error" || retrying;

  function retry() {
    if (retrying) return;
    setStatus("retrying");
    setAttempt((count) => count + 1);
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-end px-4 pb-6 text-center">
      <h1 translate="no" className="sr-only">
        AURA
      </h1>
      <AuraBoot status={status} onHome={setHome} />

      {home && (
        <>
          <div data-clear className="absolute inset-x-0 top-4 mx-auto w-fit px-12 font-mono sm:top-8">
            <p className="text-xs tracking-widest text-sky uppercase">
              {greetingFor(now)} · {dateLabel(now)}
            </p>
            <p className="text-display text-ink tabular-nums">{clockLabel(now)}</p>
          </div>
          {/* Shape as well as colour: a filled dot online, a struck-through ring otherwise. */}
          <div
            role="img"
            aria-label={statusLabel(status)}
            title={statusLabel(status)}
            className={`absolute top-4 right-4 flex size-6 items-center justify-center rounded-full border-2 ${
              status === "ok" ? "border-good" : offline ? "border-coral" : "border-dim"
            }`}
          >
            {status === "ok" ? (
              <span className="size-2.5 rounded-full bg-good" />
            ) : (
              <span className={`h-0.5 w-5 -rotate-45 ${offline ? "bg-coral" : "bg-dim"}`} />
            )}
          </div>
        </>
      )}

      {/* Always mounted, so screen readers announce every status change. */}
      <div data-clear role="status" className="relative max-w-sm wrap-break-word">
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
          data-clear
          type="button"
          onClick={retry}
          aria-disabled={retrying}
          className="relative mt-3 min-h-11 cursor-pointer touch-manipulation rounded-lg border border-edge bg-panel px-6 text-ink transition-colors [-webkit-tap-highlight-color:transparent] hover:border-edge-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue aria-disabled:cursor-wait aria-disabled:text-dim motion-reduce:transition-none"
        >
          {retrying ? "Checking…" : "Retry"}
        </button>
      )}
    </main>
  );
}
