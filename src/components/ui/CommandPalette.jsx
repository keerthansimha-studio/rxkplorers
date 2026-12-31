import { useMemo, useState } from 'react';
import Fuse from 'fuse.js';
import { Command } from 'cmdk';
import { FileDown, MapPin, Search, ShieldAlert, Stethoscope, Wallet } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './Dialog.jsx';
import { useColleges } from '../../hooks/useColleges.js';

const QUICK_ACTIONS = [
  { id: 'nmc', label: 'NMC eligibility check', hint: 'Section 07', href: '#eligibility', icon: Stethoscope, keywords: ['nmc', 'eligibility', 'neet'] },
  { id: 'budget', label: '6-year budget calculator', hint: 'Section 02', href: '#budget', icon: Wallet, keywords: ['budget', 'cost', 'fees', 'money'] },
  { id: 'map', label: 'Russia map and live weather', hint: 'Section 05', href: '#map', icon: MapPin, keywords: ['map', 'city', 'weather', 'moscow'] },
  { id: 'checklist', label: 'Parent checklist PDF download', hint: 'assets/docs/checklist-2026.pdf', href: './assets/docs/checklist-2026.pdf', icon: FileDown, keywords: ['checklist', 'pdf', 'download'] },
  { id: 'safety', label: 'Scam and trap detector', hint: 'Section 08', href: '#safety', icon: ShieldAlert, keywords: ['scam', 'safety', 'fraud', 'trap'] }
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
 * inside a cmdk palette, plus quick jump actions. Rendered through React
 * text nodes only.
 */
export default function CommandPalette({ open, onOpenChange }) {
  const { data: colleges } = useColleges();
  const [query, setQuery] = useState('');

  const fuse = useMemo(() => new Fuse(colleges, {
    keys: ['name', 'city', 'nmcStatus', 'medium'],
    threshold: 0.4,
    ignoreLocation: true
  }), [colleges]);

  const collegeResults = useMemo(() => {
    if (!query.trim()) return colleges;
    return fuse.search(query).map((result) => result.item);
  }, [colleges, fuse, query]);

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
    jumpTo('map');
  }

  function handleSelectAction(action) {
    onOpenChange(false);
    setQuery('');
    if (action.href.startsWith('#')) jumpTo(action.href.slice(1));
    else downloadHref(action.href);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0" aria-describedby={undefined}>
        <DialogTitle className="border-b border-editorial px-5 py-4 text-base">Search universities and jump to tools</DialogTitle>
        <DialogDescription className="px-5 pt-3 text-xs">
          Fuzzy search over the sample university list, plus quick links to the map, budget, checklist, NMC check, and scam detector.
        </DialogDescription>
        <Command label="Site search" shouldFilter={false} loop className="pb-3">
          <div className="flex items-center gap-2 border-b border-editorial px-4">
            <Search size={18} strokeWidth={1.5} className="h-4 w-4 text-ink" aria-hidden="true" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Type a city or university, e.g. Yoshkar-Ola"
              aria-label="Search universities"
              className="min-h-[44px] w-full bg-transparent py-2 font-mono text-sm text-black outline-none placeholder:text-ink"
            />
          </div>
          <Command.Empty className="px-5 py-4 font-mono text-xs text-ink">
            No sample university or tool matches that wording.
          </Command.Empty>
          <div className="max-h-[46vh] overflow-y-auto px-2 py-2" data-lenis-prevent>
            <Command.Group heading="Universities [SAMPLE DATA]" className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:[&_[cmdk-group-heading]]:text-ink">
              {collegeResults.map((college) => (
                <Command.Item
                  key={college.id}
                  value={college.id}
                  onSelect={() => handleSelectCollege(college)}
                  className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 px-3 font-mono text-sm text-black aria-selected:bg-cream aria-selected:outline aria-selected:outline-2 aria-selected:outline-black"
                >
                  <span>{college.name}</span>
                  <span className="text-xs text-ink">{college.city}</span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Quick actions" className="mt-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:[&_[cmdk-group-heading]]:text-ink">
              {quickResults.map((action) => (
                <Command.Item
                  key={action.id}
                  value={action.id}
                  onSelect={() => handleSelectAction(action)}
                  className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 px-3 font-mono text-sm text-black aria-selected:bg-cream aria-selected:outline aria-selected:outline-2 aria-selected:outline-black"
                >
                  <span className="flex items-center gap-2">
                    <action.icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    {action.label}
                  </span>
                  <span className="text-xs text-ink">{action.hint}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
