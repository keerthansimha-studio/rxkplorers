import { useMemo, useState } from 'react';
import Fuse from 'fuse.js';
import { Command } from 'cmdk';
import { FileDown, GraduationCap, MapPin, MessagesSquare, Scale, Search, ShieldAlert, Stethoscope, Wallet } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './Dialog.jsx';
import { useColleges } from '../../hooks/useColleges.js';
import { useTranslation } from 'react-i18next';

const QUICK_ACTIONS = [
  { id: 'nmc', label: 'NMC eligibility check', hint: 'Section 07', href: '#eligibility', icon: Stethoscope, keywords: ['nmc', 'eligibility', 'neet', 'patriata'] },
  { id: 'budget', label: '6-year budget calculator', hint: 'Section 02', href: '#costs', icon: Wallet, keywords: ['budget', 'cost', 'fees', 'money', 'kharcha'] },
  { id: 'map', label: 'Cities, flights and live weather', hint: 'Section 05', href: '#cities', icon: MapPin, keywords: ['map', 'city', 'weather', 'moscow', 'kazan', 'shahar'] },
  { id: 'compare', label: 'India vs Russia comparison', hint: 'Section 03', href: '#compare', icon: Scale, keywords: ['compare', 'vs', 'tulna'] },
  { id: 'checklist', label: 'Parent checklist PDF download', hint: 'assets/docs/checklist-2026.pdf', href: './assets/docs/checklist-2026.pdf', icon: FileDown, keywords: ['checklist', 'pdf', 'download', 'guide'] },
  { id: 'campus', label: 'Campus gallery and student vlogs', hint: 'Section 09', href: '#campus', icon: GraduationCap, keywords: ['campus', 'hostel', 'mess', 'vlog', 'gallery'] },
  { id: 'admissions', label: 'Counselling form and parent guide', hint: 'Section 10', href: '#admissions', icon: MessagesSquare, keywords: ['contact', 'counselor', 'admission', 'whatsapp', 'call'] },
  { id: 'safety', label: 'Scam and trap detector', hint: 'Section 07', href: '#eligibility', icon: ShieldAlert, keywords: ['scam', 'safety', 'fraud', 'trap', 'jhaalsa'] }
];

function jumpTo(targetId) {
  const element = document.getElementById(targetId);
  if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function downloadHref(href) {
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.setAttribute('download', '');
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}

/**
 * Ctrl+K / Cmd+K instant search: Fuse.js fuzzy matching over colleges.json
 * plus guides (FAQ + traps) and quick jump actions. Rendered through React
 * text nodes only, in the Loopsii paper system.
 */
export default function CommandPalette({ open, onOpenChange }) {
  const { t } = useTranslation();
  const { data: colleges } = useColleges();
  const [query, setQuery] = useState('');

  const faqItems = t('s10.items.list', { returnObjects: true });
  const faqList = Array.isArray(faqItems) ? faqItems : [];
  const traps = t('islands.traps.list', { returnObjects: true });
  const trapList = Array.isArray(traps) ? traps : [];

  const guides = useMemo(() => ([
    ...faqList.map((item) => ({ id: `faq-${item.q}`, label: item.q, href: '#faq', kind: 'faq' })),
    ...trapList.map((item) => ({ id: `trap-${item.title}`, label: item.title, href: '#eligibility', kind: 'trap' }))
  ]), [faqList, trapList]);

  const fuse = useMemo(() => new Fuse(colleges, {
    keys: ['name', 'city', 'nmcStatus', 'medium'],
    threshold: 0.4,
    ignoreLocation: true
  }), [colleges]);

  const guideFuse = useMemo(() => new Fuse(guides, {
    keys: ['label'],
    threshold: 0.4,
    ignoreLocation: true
  }), [guides]);

  const collegeResults = useMemo(() => {
    if (!query.trim()) return colleges;
    return fuse.search(query).map((result) => result.item);
  }, [colleges, fuse, query]);

  const guideResults = useMemo(() => {
    if (!query.trim()) return guides;
    return guideFuse.search(query).map((result) => result.item);
  }, [guides, guideFuse, query]);

  const quickResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_ACTIONS;
    return QUICK_ACTIONS.filter((action) => (
      action.label.toLowerCase().includes(q)
      || action.keywords.some((keyword) => keyword.includes(q))
    ));
  }, [query]);

  function handleSelectCollege(college) {
    onOpenChange(false);
    setQuery('');
    jumpTo('cities');
  }

  function handleSelectGuide(guide) {
    onOpenChange(false);
    setQuery('');
    jumpTo(guide.href.slice(1));
  }

  function handleSelectAction(action) {
    onOpenChange(false);
    setQuery('');
    if (action.href.startsWith('#')) jumpTo(action.href.slice(1));
    else downloadHref(action.href);
  }

  const groupClass = '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-ink-soft';
  const itemClass = 'flex min-h-[44px] cursor-pointer items-center justify-between gap-3 px-3 font-mono text-sm text-ink aria-selected:bg-paper-alt aria-selected:outline aria-selected:outline-2 aria-selected:outline-[#1C1C1A]';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0" aria-describedby={undefined}>
        <DialogTitle className="border-b border-hairline px-5 py-4 text-base text-ink">{t('palette.title', '')}</DialogTitle>
        <DialogDescription className="px-5 pt-3 text-xs text-ink-soft">
          {t('palette.description', '')}
        </DialogDescription>
        <Command label={t('palette.title', '')} shouldFilter={false} loop className="pb-3">
          <div className="flex items-center gap-2 border-b border-hairline px-4">
            <Search size={18} strokeWidth={1.5} className="h-4 w-4 text-ink" aria-hidden="true" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder={t('palette.placeholder', '')}
              aria-label={t('palette.placeholder', '')}
              className="min-h-[44px] w-full bg-transparent py-2 font-mono text-sm text-ink outline-none placeholder:text-ink-soft"
            />
          </div>
          <Command.Empty className="px-5 py-4 font-mono text-xs text-ink">
            {t('palette.empty', '')}
          </Command.Empty>
          <div className="max-h-[46vh] overflow-y-auto px-2 py-2" data-testid="palette-results">
            <Command.Group heading={t('palette.universities', '')} className={groupClass}>
              {collegeResults.map((college) => (
                <Command.Item
                  key={college.id}
                  value={college.id}
                  onSelect={() => handleSelectCollege(college)}
                  className={itemClass}
                >
                  <span>{college.name}</span>
                  <span className="text-xs text-ink-soft">{college.city}</span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading={t('palette.guides', '')} className={`mt-2 ${groupClass}`}>
              {guideResults.map((guide) => (
                <Command.Item
                  key={guide.id}
                  value={guide.id}
                  onSelect={() => handleSelectGuide(guide)}
                  className={itemClass}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <ShieldAlert size={15} strokeWidth={1.5} aria-hidden="true" className={guide.kind === 'trap' ? 'text-ink' : 'text-ink-soft'} />
                    <span className="truncate">{guide.label}</span>
                  </span>
                  <span className="text-xs text-ink-soft">{guide.kind === 'trap' ? t('islands.eligibility.trapsTitle', '') : t('s10.eyebrow', '')}</span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading={t('palette.actions', '')} className={`mt-2 ${groupClass}`}>
              {quickResults.map((action) => (
                <Command.Item
                  key={action.id}
                  value={action.id}
                  onSelect={() => handleSelectAction(action)}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <action.icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    {t(`palette.actions.${action.id}.label`, action.label)}
                  </span>
                  <span className="text-xs text-ink-soft">{t(`palette.actions.${action.id}.hint`, action.hint)}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
