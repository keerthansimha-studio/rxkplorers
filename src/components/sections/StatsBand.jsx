import CountUpImport from 'react-countup';
import { useTranslation } from 'react-i18next';
import LottieIcon from '../LottieIcon.jsx';

// react-countup ships a UMD/CJS build (`exports.default = CountUp` with
// `__esModule`). Vite 8's dependency prebundle re-exports the raw CJS module
// object as the default, so a plain default import can resolve to an object;
// rendering it throws React error #130 (element type invalid), which unmounts
// the whole tree and leaves a blank white page under the production base path.
// Normalizing here keeps every interop behaviour (function, {default} wrapper)
// pointed at the real component, and the render falls back to the static
// figure so the section can never blank the page again.
const CountUp =
  typeof CountUpImport === 'function'
    ? CountUpImport
    : CountUpImport && typeof CountUpImport.default === 'function'
      ? CountUpImport.default
      : null;

const STATS = [
  { value: 6, suffix: '', label: 'MBBS programme duration', lottie: 'medical-pulse', note: 'Standard programme length across the sample listings' },
  { value: 5, suffix: '', label: 'Sample partner cities', lottie: null, note: 'Moscow, Kazan, Volgograd, St. Petersburg, Yoshkar-Ola ([SAMPLE DATA])' },
  { value: 100, suffix: '%', label: 'English-medium programmes', lottie: 'verified-shield', note: 'Sample listings filtered to English-medium programmes' }
];

/** Factual headline figures only: no placement percentages, no invented counts. */
export default function StatsBand() {
  const { t } = useTranslation();
  return (
    <section aria-label={t('stats.aria')} className="border-y border-editorial bg-cream">
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-6 px-5 py-8 sm:grid-cols-3">
        {STATS.map(({ value, suffix, label, lottie, note }) => (
          <div key={label} className="flex items-start gap-4">
            {lottie ? <LottieIcon name={lottie} size={44} className="mt-1" /> : null}
            <div>
              <p className="font-mono text-3xl font-medium text-black">
                {CountUp ? <CountUp end={value} suffix={suffix} duration={1.6} preserveValue /> : `${value}${suffix}`}
              </p>
              <p className="font-display text-base font-bold">{t(label)}</p>
              <p className="mt-1 font-body text-xs text-ink">{t(note)}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
