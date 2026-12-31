/**
 * Env-gated monitoring bootstrap. Stays completely dormant when
 * VITE_SENTRY_DSN is empty (the committed default), so the site produces
 * zero unconfigured network errors in development and in Phase 1 deploys.
 */
import { ENV, isConfigured } from './env.js';

let monitoringReady = false;

export async function initMonitoring() {
  if (monitoringReady || !isConfigured(ENV.SENTRY_DSN)) return false;
  try {
    const Sentry = await import('@sentry/react');
    Sentry.init({
      dsn: ENV.SENTRY_DSN,
      environment: import.meta.env.MODE || 'production',
      // Release labels come from CI; locally the build hash is unavailable.
      sendDefaultPii: false
    });
    monitoringReady = true;
    return true;
  } catch {
    // Monitoring must never break the app.
    return false;
  }
}
