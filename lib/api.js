// Single fetch wrapper for every backend call (PRD W-2).
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:11023";

export async function apiGet(path, { timeoutMs = 5000, signal } = {}) {
  const timeout = AbortSignal.timeout(timeoutMs);
  const res = await fetch(`${API_BASE_URL}${path}`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!res.ok) throw new Error(`Request to ${path} failed with status ${res.status}`);
  return res.json();
}
