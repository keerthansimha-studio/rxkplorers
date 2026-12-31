import { useCallback, useEffect, useRef, useState } from 'react';
import { ReactCompareSlider, ReactCompareSliderHandle } from 'react-compare-slider';
import { useTranslation } from 'react-i18next';

const STEP = 10;

function Side({ variant, title, tag, rows }) {
  const isRussia = variant === 'russia';
  return (
    <div className={`flex min-h-[430px] flex-col p-6 sm:p-8 ${isRussia ? 'bg-[#F7FBEA]' : 'bg-[#F4F3EF]'}`}>
      <p className="mono-micro">{title}</p>
      <p className={`mt-1 inline-block w-fit rounded-full px-3 py-1 font-mono text-[11px] font-medium ${isRussia ? 'bg-lime text-ink' : 'bg-paper-alt text-ink'}`}>
        {tag}
      </p>
      <div className="mt-5 flex flex-1 flex-col justify-between gap-3">
        {rows.map((row) => (
          <div key={row.key} className="border-t border-hairline pt-3" data-testid={`${row.testid}-${variant}`}>
            <p className="text-[13px] font-medium text-ink-soft">{row.label}</p>
            <p className={`mt-1 font-display text-[18px] font-semibold leading-snug sm:text-[20px] ${isRussia ? 'text-ink' : 'text-ink'}`}>
              {isRussia ? row.valueRussia : row.valueIndia}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * The lazy compare slider: five mirrored rows on two paper layers, 50/50 at
 * rest so neither side reads as hidden. The custom handle is a 48px ink
 * pill with a full slider-role keyboard contract (arrows, Home, End).
 */
export default function CompareSliderInner({ rows }) {
  const { t } = useTranslation();
  const [position, setPosition] = useState(50);
  const rootRef = useRef(null);

  // The library renders its own focusable handle root alongside our
  // slider-role wrapper. One accessible control is the contract: park the
  // library's internal root out of the tab order on mount.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const timer = window.setTimeout(() => {
      for (const el of root.querySelectorAll('[tabindex="0"]')) {
        if (!el.hasAttribute('data-testid') && !el.closest('[data-testid="compare-handle"]')) {
          el.setAttribute('tabindex', '-1');
        }
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const onKeyDown = useCallback((event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setPosition((prev) => Math.max(0, prev - STEP));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setPosition((prev) => Math.min(100, prev + STEP));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setPosition(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setPosition(100);
    }
  }, []);

  const translatedRows = rows.map((row) => ({
    ...row,
    label: t(`compare.${row.key}`, ''),
    valueIndia: t(`islands.compare.rows.${row.key}.india`, ''),
    valueRussia: t(`islands.compare.rows.${row.key}.russia`, '')
  }));

  return (
    <div className="relative" ref={rootRef}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={t('islands.compare.handleAria', '')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={position}
        onKeyDown={onKeyDown}
        data-testid="compare-handle"
        className="absolute left-1/2 top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] sm:block"
      >
        <span className="inline-grid h-12 w-14 place-items-center rounded-full bg-ink text-[#F4F3EF] shadow-[0_4px_14px_rgba(28,28,26,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
            <path d="M8 3 4 7l4 4" />
            <path d="M4 7h16" />
            <path d="m16 21 4-4-4-4" />
            <path d="M20 17H4" />
          </svg>
        </span>
      </div>
      <ReactCompareSlider
        position={position}
        onPositionChange={setPosition}
        handle={
          <ReactCompareSliderHandle
            buttonStyle={{
              background: '#1C1C1A',
              border: 0,
              borderRadius: 999,
              color: '#F4F3EF',
              height: 48,
              width: 56,
              boxShadow: '0 4px 14px rgba(28,28,26,0.3)'
            }}
            handleStyle={{ width: 4, background: '#1C1C1A' }}
          />
        }
        itemOne={<Side variant="india" title={t('islands.compare.indiaPanel', '')} tag={t('compare.indiaTag', '')} rows={translatedRows} />}
        itemTwo={<Side variant="russia" title={t('islands.compare.russiaPanel', '')} tag={t('islands.compare.russiaPanel', '') && t('compare.russiaTag', '')} rows={translatedRows} />}
        style={{ width: '100%', height: 430 }}
        portrait={false}
      />
    </div>
  );
}
