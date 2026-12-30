import { useEffect, useState } from 'react';

const FETCH_TIMEOUT_MS = 5000;

/**
 * Fetch a public JSON data file with a 5,000ms AbortController timeout and a
 * built-in fallback, mirroring the V1 offline discipline. All content renders
 * through React text nodes, never markup injection.
 */
export function useJsonData(path, fallback) {
  const [data, setData] = useState(fallback);
  const [source, setSource] = useState('fallback');

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    async function load() {
      try {
        const response = await fetch(path, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = await response.json();
        if (!cancelled && Array.isArray(json) && json.length) {
          setData(json);
          setSource('live');
        }
      } catch {
        // Offline or timed out: keep the built-in fallback data.
        if (!cancelled) setSource('fallback');
      } finally {
        window.clearTimeout(timer);
      }
    }

    load();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [path]);

  return { data, source };
}
