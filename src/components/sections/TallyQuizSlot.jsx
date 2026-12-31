import { useTranslation } from 'react-i18next';
import { ENV, isConfigured } from '../../config/env.js';

const TALLY_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * Dormant Tally.so eligibility quiz. With VITE_TALLY_FORM_ID empty (the
 * committed default) a clean slot card renders and no iframe is ever created.
 */
export default function TallyQuizSlot() {
  const { t } = useTranslation();
  const configured = isConfigured(ENV.TALLY_FORM_ID) && TALLY_ID_RE.test(ENV.TALLY_FORM_ID);

  return (
    <section id="quiz" aria-labelledby="quiz-title" className="mx-auto max-w-6xl px-5 pb-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs tracking-widest">{t('tally.kicker')}</p>
        <h2 id="quiz-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          {t('tally.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body font-light text-cream">{t('tally.intro')}</p>
      </div>
      <div className="mt-4" data-testid="tally-slot">
        {configured ? (
          <iframe
            src={`https://tally.so/embed/${ENV.TALLY_FORM_ID}`}
            title={t('tally.title')}
            loading="lazy"
            className="h-[560px] w-full border border-editorial bg-white"
            data-lenis-prevent
          />
        ) : (
          <div className="border border-dashed border-ink bg-cream p-6 text-center">
            <p className="font-mono text-xs font-medium text-ink">{t('tally.slot')}</p>
          </div>
        )}
      </div>
    </section>
  );
}
