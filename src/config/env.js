/**
 * Public client configuration. Every value comes from import.meta.env.VITE_*
 * with an empty safe default committed to git. Zero secrets live here:
 * private keys stay in serverless/ environment stores.
 */
const raw = (name) => import.meta.env[name] || '';

export const ENV = {
  // Monitoring (dormant until a DSN is provided at build time)
  SENTRY_DSN: raw('VITE_SENTRY_DSN'),

  // Lead pipeline / endpoints (Phase U4)
  LEAD_ENDPOINT: raw('VITE_LEAD_ENDPOINT'),
  ASSISTANT_ENDPOINT: raw('VITE_ASSISTANT_ENDPOINT'),
  WEB3FORMS_KEY: raw('VITE_WEB3FORMS_KEY'),

  // Document uploads (Phase U4)
  CLOUDINARY_CLOUD: raw('VITE_CLOUDINARY_CLOUD'),
  CLOUDINARY_PRESET: raw('VITE_CLOUDINARY_PRESET'),

  // Reviews widget (Phase U3 dormant slot, Phase 2B wiring)
  REVIEWS_WIDGET_ID: raw('VITE_REVIEWS_WIDGET_ID'),

  // Lead + booking tools (Phase U4)
  TALLY_FORM_ID: raw('VITE_TALLY_FORM_ID'),

  // Dormant chat embeds (Phase U4 placeholders, Phase 2B activation;
  // see SECURITY.md for the CSP origins each one requires)
  TAWK_PROPERTY_ID: raw('VITE_TAWK_PROPERTY_ID'),
  CHATBOT_EMBED_URL: raw('VITE_CHATBOT_EMBED_URL'),

  // Portal + booking placeholders (Phase U4)
  CLERK_PUBLISHABLE_KEY: raw('VITE_CLERK_PUBLISHABLE_KEY'),
  CAL_LINK: raw('VITE_CAL_LINK')
};

export function isConfigured(value) {
  return typeof value === 'string' && value.trim().length > 0;
}
