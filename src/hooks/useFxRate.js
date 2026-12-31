import { useEffect, useState } from 'react';

const FX_URL = 'https://open.er-api.com/v6/latest/RUB';
const FETCH_TIMEOUT_MS = 5000;
const CACHED_RATE = 1.05;

let cachedResult = null;
let pendingPromise = null;

async function loadRate() {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(FX_URL, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const inr = Number(data?.rates?.INR);
    // Plausibility window carried over from V1: 0 < rate <= 100.
    if (!Number.isFinite(inr) || inr <= 0 || inr > 100) throw new Error('Implausible INR rate');
    return { rate: inr, live: true };
  } catch {
    return { rate: CACHED_RATE, live: false };
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Live RUB -> INR rate from open.er-api.com with a 5-second abort window and
 * the 1.05 cached fallback. Fetched once per session and shared between the
 * calculator and the PDF generator.
 */
export function useFxRate() {
  const [state, setState] = useState(() => cachedResult || { rate: CACHED_RATE, live: false });

  useEffect(() => {
    if (cachedResult) {
      setState(cachedResult);
      return undefined;
    }
    let cancelled = false;
    pendingPromise = pendingPromise || loadRate();
    pendingPromise.then((result) => {
      cachedResult = result;
      pendingPromise = null;
      if (!cancelled) setState(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const badge = state.live ? 'Live' : 'Cached estimate';
  return {
    ...state,
    badge,
    line: `1 RUB = ${state.rate.toFixed(2)} INR (${badge})`
  };
}
