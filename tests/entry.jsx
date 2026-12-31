/**
 * Regression bundle entry. esbuild builds this file twice — once with an
 * all-empty import.meta.env (dormant mode) and once with placeholder
 * credentials (configured mode). Everything else is identical.
 *
 * The module both mounts <App /> and re-exports the preserved V2 logic
 * modules so the suite can assert their contracts inside the same
 * import.meta.env context the app sees.
 */
import { createRoot } from 'react-dom/client';
import App from '../src/App.jsx';
import '../src/i18n/index.js';
import { initMonitoring } from '../src/config/monitoring.js';

export * from '../src/lib/quote.js';
export * from '../src/lib/collegeMath.js';
export * from '../src/lib/leadPipeline.js';
export * from '../src/lib/sessionBrief.js';
export * from '../src/lib/videoUrl.js';
export { ENV, isConfigured } from '../src/config/env.js';

initMonitoring();

const root = createRoot(document.getElementById('root'));
root.render(<App />);
window.__APP_MOUNTED = true;
