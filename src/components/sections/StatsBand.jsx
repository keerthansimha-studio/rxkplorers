import CountUp from 'react-countup';
import { useTranslation } from 'react-i18next';
import LottieIcon from '../LottieIcon.jsx';

const STATS = [
  { value: 6, suffix: '', label: 'Years MBBS Duration', lottie: 'medical-pulse', note: 'Standard programme length across the sample listings' },
  { value: 5, suffix: '', label: 'Sample Partner Cities', lottie: null, note: 'Moscow, Kazan, Volgograd, St. Petersburg, Yoshkar-Ola ([SAMPLE DATA])' },
  { value: 100, suffix: '%', label: 'English-Medium Filter', lottie: 'verified-shield', note: 'Sample listings filtered to English-medium programmes' }
];

/** Factual headline figures only: no placement percentages, no invented counts. */
export default function StatsBand() {
  const { t } = useTranslation();
  return (
    <section aria-label={t('stats.aria')} className="border-y border-editorial bg-cream">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:grid-cols-3">
        {STATS.map(({ value, suffix, label, lottie, note }) => (
          <div key={label} className="flex items-start gap-4">
            {lottie ? <LottieIcon name={lottie} size={44} className="mt-1" /> : null}
            <div>
              <p className="font-mono text-3xl font-medium text-black">
                <CountUp end={value} suffix={suffix} duration={1.6} preserveValue />
              </p>
              <p className="font-display text-base font-bold">{t(label)}</p>
              <p className="mt-1 font-body text-xs font-light text-ink">{t(note)}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
