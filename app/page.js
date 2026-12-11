"use client";

import { useEffect, useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:11023";

export default function Home() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    fetch(`${API_BASE_URL}/health`)
      .then((res) => {
        if (!res.ok) throw new Error("bad response");
        return res.json();
      })
      .then(() => setStatus("ok"))
      .catch(() => setStatus("error"));
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#0B0F1E",
        color: "#EAF4FF",
        fontFamily: "-apple-system, Segoe UI, Roboto, sans-serif",
      }}
    >
      <h1
        style={{
          fontSize: "56px",
          fontWeight: 800,
          letterSpacing: "2px",
          background: "linear-gradient(90deg, #8B5CF6, #38BDF8)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          marginBottom: "12px",
        }}
      >
        AURA
      </h1>
      <p style={{ color: "#94A3B8", marginBottom: "24px" }}>
        Personal AI Assistant — Web Dashboard
      </p>

      {status === "checking" && <p style={{ color: "#94A3B8" }}>Checking backend…</p>}
      {status === "ok" && (
        <p style={{ color: "#6EE7B7", fontFamily: "monospace" }}>Backend connected ✓</p>
      )}
      {status === "error" && (
        <p style={{ color: "#ff8a80", fontFamily: "monospace", maxWidth: 400, textAlign: "center" }}>
          Could not reach backend at {API_BASE_URL}. Make sure it&apos;s running
          (uvicorn main:app --reload --port 11023) and NEXT_PUBLIC_API_URL is set correctly.
        </p>
      )}
    </main>
  );
}
