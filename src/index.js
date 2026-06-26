import express from "express";

const targetUrl = process.env.TARGET_HEALTH_URL;
const intervalMs = Number(process.env.PING_INTERVAL_MS || 30000);
const timeoutMs = Number(process.env.PING_TIMEOUT_MS || 10000);
const port = Number(process.env.PORT || 3000);

let isPinging = false;
let lastResult = null;
let totalPings = 0;
let totalFailures = 0;

if (!targetUrl) {
  console.error("Missing TARGET_HEALTH_URL env var. Example: https://your-api.onrender.com/health");
  process.exit(1);
}

async function pingTarget() {
  if (isPinging) {
    console.log("Previous ping still running. Skipping this tick.");
    return;
  }

  isPinging = true;
  totalPings += 1;
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(targetUrl, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
      headers: {
        "user-agent": "gpay-health-agent/1.0"
      }
    });

    lastResult = {
      ok: response.ok,
      status: response.status,
      durationMs: Date.now() - startedAt,
      checkedAt: new Date().toISOString()
    };

    if (!response.ok) {
      totalFailures += 1;
    }

    console.log(
      `[${lastResult.checkedAt}] ping status=${lastResult.status} ok=${lastResult.ok} duration=${lastResult.durationMs}ms`
    );
  } catch (error) {
    totalFailures += 1;
    lastResult = {
      ok: false,
      error: error.name === "AbortError" ? "timeout" : error.message,
      durationMs: Date.now() - startedAt,
      checkedAt: new Date().toISOString()
    };

    console.error(
      `[${lastResult.checkedAt}] ping failed error=${lastResult.error} duration=${lastResult.durationMs}ms`
    );
  } finally {
    clearTimeout(timeout);
    isPinging = false;
  }
}

const app = express();

app.get("/", (request, response) => {
  response.json({
    service: "health-agent-30s",
    status: "running",
    targetUrl,
    intervalMs,
    timeoutMs,
    totalPings,
    totalFailures,
    lastResult
  });
});

app.get("/health", (request, response) => {
  response.json({
    status: "ok",
    checkedAt: new Date().toISOString()
  });
});

app.listen(port, () => {
  console.log(`Health agent running on port ${port}`);
  console.log(`Target: ${targetUrl}`);
  console.log(`Interval: ${intervalMs}ms`);
  pingTarget();
  setInterval(pingTarget, intervalMs);
});
