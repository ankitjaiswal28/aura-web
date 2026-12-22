import { afterEach, test } from "node:test";
import assert from "node:assert/strict";

import { API_BASE_URL, apiGet } from "./api.js";

const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

// A backend that never answers: settles only when the request is aborted.
function hangingFetch(_url, { signal }) {
  return new Promise((_resolve, reject) => {
    const keepAlive = setTimeout(() => reject(new Error("request was never aborted")), 1000);
    const abort = () => {
      clearTimeout(keepAlive);
      reject(signal.reason);
    };
    if (signal.aborted) abort();
    else signal.addEventListener("abort", abort, { once: true });
  });
}

test("returns the JSON body from the base URL plus path", async () => {
  let requestedUrl;
  globalThis.fetch = async (url) => {
    requestedUrl = url;
    return new Response(JSON.stringify({ status: "ok" }), { status: 200 });
  };

  assert.deepEqual(await apiGet("/health"), { status: "ok" });
  assert.equal(requestedUrl, `${API_BASE_URL}/health`);
});

test("throws on a non-2xx response", async () => {
  globalThis.fetch = async () => new Response("{}", { status: 503 });

  await assert.rejects(apiGet("/health"), /503/);
});

test("gives up after the timeout", async () => {
  globalThis.fetch = hangingFetch;

  await assert.rejects(apiGet("/health", { timeoutMs: 20 }), { name: "TimeoutError" });
});

test("stops when the caller cancels", async () => {
  globalThis.fetch = hangingFetch;
  const controller = new AbortController();

  const request = apiGet("/health", { signal: controller.signal });
  controller.abort();

  await assert.rejects(request, { name: "AbortError" });
});
