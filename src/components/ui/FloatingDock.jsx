import { Suspense, lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bot, MessageCircle } from 'lucide-react';
import { buildWhatsAppPrefill } from '../../lib/sessionBrief.js';
import { captureUtmSource, createWhatsAppHandoff } from '../../lib/leadPipeline.js';
import { setUtmSource } from '../../lib/sessionBrief.js';

const HybridAssistant = lazy(() => import('../assistant/HybridAssistant.jsx'));

/**
 * The single floating dock: one compact bottom-right pill that expands into
 * the counselor drawer (local guide / AI counselor) plus a direct WhatsApp
 * handoff. Replaces the three colliding corner widgets; sits at bottom-5
 * right-5 and never overlaps hero copy on load.
 */
export default function FloatingDock() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [assistantMounted, setAssistantMounted] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const [waUrl] = useState(() => {
    setUtmSource(captureUtmSource());
    return createWhatsAppHandoff(buildWhatsAppPrefill());
  });

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2" data-testid="floating-dock">
      {open ? (
        <div
          role="group"
          aria-label={t('dock.panelAria')}
          className="grid grid-cols-1 gap-2 rounded-xl border border-editorial bg-white p-3 shadow-[0_8px_28px_rgba(28,28,26,0.14)]"
          data-testid="dock-panel"
        >
          <button
            type="button"
            id="assistant-fab"
            onClick={() => {
              setAssistantMounted(true);
              setAssistantOpen(true);
            }}
            aria-label={t('assistant.openAria')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-editorial bg-white px-4 font-body text-sm font-medium text-black transition-colors duration-150 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
          >
            <Bot size={18} strokeWidth={1.5} aria-hidden="true" />
            {t('assistant.open')}
          </button>
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('fab.whatsappAria')}
              data-testid="wa-fab"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-yellow px-4 font-body text-sm font-medium text-night transition-colors duration-150 hover:bg-lime-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
            >
              <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
              {t('fab.whatsapp')}
            </a>
          ) : null}
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? t('dock.closeAria') : t('dock.openAria')}
        data-testid="dock-toggle"
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-night px-5 py-2.5 font-body text-sm font-medium text-herotext shadow-[0_8px_24px_rgba(28,28,26,0.24)] transition-colors duration-150 hover:bg-[#2A2A26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
      >
        <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
        {t('dock.label')}
      </button>
      {assistantMounted ? (
        <Suspense
          fallback={
            <div
              className="fixed bottom-20 right-5 z-40 w-[min(360px,calc(100vw-40px))] rounded-[16px] border border-hairline bg-white p-4 shadow-[0_8px_24px_rgba(28,28,26,0.10)]"
              data-testid="assistant-skeleton"
            >
              <div className="h-3 w-28 rounded bg-paper-alt" />
              <div className="mt-3 h-3 w-full rounded bg-paper-alt" />
              <div className="mt-2 h-3 w-2/3 rounded bg-paper-alt" />
              <div className="mt-4 h-11 w-full rounded-[12px] bg-paper-alt" />
            </div>
          }
        >
          <HybridAssistant open={assistantOpen} onOpenChange={setAssistantOpen} />
        </Suspense>
      ) : null}
    </div>
  );
}
