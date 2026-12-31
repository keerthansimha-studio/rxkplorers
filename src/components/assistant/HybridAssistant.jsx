import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bot, Send } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '../ui/Sheet.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { useJsonData } from '../../hooks/useJsonData.js';
import { useColleges } from '../../hooks/useColleges.js';
import { ENV } from '../../config/env.js';
import { sanitizeText } from '../../lib/quote.js';
import { formatInr, sixYearEstimate } from '../../lib/collegeMath.js';
import { getSessionBrief } from '../../lib/sessionBrief.js';

const ASSISTANT_TIMEOUT_MS = 6000;
const MAX_MESSAGE_LENGTH = 500;
const HISTORY_LIMIT = 4;

function tokenize(query) {
  return String(query || '').toLowerCase().split(/[^a-z0-9]+/).filter((token) => token.length > 1).slice(0, 12);
}

function scoreEntry(entry, tokens) {
  let score = 0;
  const question = entry.question.toLowerCase();
  const answer = entry.answer.toLowerCase();
  const keywordSet = new Set(entry.keywords.map((keyword) => String(keyword).toLowerCase()));
  for (const token of tokens) {
    if (keywordSet.has(token)) score += 4;
    else if (question.includes(token)) score += 2;
    else if (answer.includes(token)) score += 1;
  }
  return score;
}

function buildCorpus(faqEntries, colleges, scamEntries) {
  const entries = [];
  for (const item of faqEntries || []) {
    entries.push({
      source: 'FAQ',
      question: String(item.question || ''),
      answer: String(item.answer || ''),
      keywords: Array.isArray(item.keywords) ? item.keywords : []
    });
  }
  for (const item of scamEntries || []) {
    entries.push({
      source: 'Scam warning',
      question: String(item.title || ''),
      answer: String(item.warning || ''),
      keywords: [item.category, ...String(item.title || '').toLowerCase().split(/[^a-z0-9]+/)].filter(Boolean)
    });
  }
  for (const college of colleges || []) {
    const nameWords = `${college.name} ${college.city}`.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
    entries.push({
      source: 'COLLEGES [SAMPLE DATA]',
      question: `${college.name}, ${college.city}`,
      answer: `Sample listing: tuition ${Number(college.annualTuitionRub).toLocaleString('en-IN')} RUB per year, hostel ${Number(college.hostelRub).toLocaleString('en-IN')} RUB, medium ${college.medium}, NMC status "${college.nmcStatus}". Sample six-year total ${formatInr(sixYearEstimate(college))} at the cached exchange rate.`,
      keywords: [...new Set([...nameWords, String(college.city || '').toLowerCase(), 'college', 'university', 'universities'])]
    });
  }
  return entries;
}

/**
 * Hybrid counselor drawer: the LOCAL GUIDE searches faq.json, colleges.json,
 * and scamTraps.json offline; when VITE_ASSISTANT_ENDPOINT is configured the
 * AI COUNSELOR mode calls the worker with a 6-second abort, a 4-turn history,
 * and falls back to the local guide on any failure. Replies render as React
 * text nodes only.
 */
export default function HybridAssistant({ open, onOpenChange }) {
  const { t } = useTranslation();
  const { data: faqEntries } = useJsonData('./data/faq.json', []);
  const { data: colleges } = useColleges();
  const { data: scamEntries } = useJsonData('./data/scamTraps.json', []);
  const [mode, setMode] = useState('local');
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const historyRef = useRef([]);

  const endpointReady = /^https:\/\/\S+/.test(ENV.ASSISTANT_ENDPOINT);
  const corpus = useMemo(() => buildCorpus(faqEntries, colleges, scamEntries), [faqEntries, colleges, scamEntries]);

  function localSearch(query) {
    const tokens = tokenize(query);
    if (!tokens.length) return [];
    return corpus
      .map((entry) => ({ entry, score: scoreEntry(entry, tokens) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.entry);
  }

  async function askWorker(message) {
    if (!endpointReady) return null;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), ASSISTANT_TIMEOUT_MS);
    try {
      const brief = getSessionBrief();
      const response = await fetch(ENV.ASSISTANT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: sanitizeText(message, MAX_MESSAGE_LENGTH),
          history: historyRef.current.slice(-HISTORY_LIMIT),
          contextSummary: sanitizeText([brief.budgetSummary, brief.eligibilitySummary].filter(Boolean).join(' | '), 600)
        }),
        signal: controller.signal
      });
      if (!response.ok) return null;
      const data = await response.json();
      return sanitizeText(data?.reply, 1200) || null;
    } catch {
      return null;
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function handleSend(event) {
    event.preventDefault();
    const query = draft.trim();
    if (!query || busy) return;
    setDraft('');
    setBusy(true);
    setMessages((prev) => [...prev, { role: 'user', text: sanitizeText(query, MAX_MESSAGE_LENGTH) }]);
    try {
      let replyText = '';
      let replyMode = 'local';
      if (mode === 'ai' && endpointReady) {
        const reply = await askWorker(query);
        if (reply) {
          replyText = reply;
          replyMode = 'ai';
        }
      }
      if (!replyText) {
        const results = localSearch(query);
        replyText = results.length
          ? results.map((entry) => `${entry.question}: ${entry.answer}`).join('\n\n')
          : t('assistant.noMatch');
        replyMode = 'local';
      }
      historyRef.current = [...historyRef.current, { q: query.slice(0, 120), a: replyText.slice(0, 120) }].slice(-HISTORY_LIMIT);
      setMessages((prev) => [...prev, { role: 'assistant', text: replyText, mode: replyMode }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-[min(92vw,26rem)] flex-col" closeLabel={t('assistant.close')}>
        <SheetHeader>
          <SheetTitle className="text-lg">{t('assistant.title')}</SheetTitle>
          <SheetDescription>{t('assistant.intro')}</SheetDescription>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {endpointReady ? (
              <Button variant={mode === 'ai' ? 'primary' : 'outline'} onClick={() => setMode(mode === 'ai' ? 'local' : 'ai')}>
                {t('assistant.modeAi')}
              </Button>
            ) : null}
            <Badge variant={mode === 'ai' && endpointReady ? 'default' : 'ink'}>
              {mode === 'ai' && endpointReady ? t('assistant.badgeAi') : t('assistant.badgeLocal')}
            </Badge>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto border-t border-editorial pt-3" data-lenis-prevent data-testid="assistant-log">
          {messages.length === 0 ? (
            <p className="font-mono text-xs text-ink">{t('assistant.empty')}</p>
          ) : (
            messages.map((message, index) => (
              <div key={index} className="mb-3 border border-editorial bg-white p-3">
                <p className="font-mono text-[10px] text-ink">
                  {message.role === 'user' ? t('assistant.youLabel') : (message.mode === 'ai' ? t('assistant.badgeAi') : t('assistant.badgeLocal'))}
                </p>
                <p className="mt-1 whitespace-pre-wrap font-body text-sm">{message.text}</p>
              </div>
            ))
          )}
          {busy ? <p className="font-mono text-xs text-ink">{t('assistant.thinking')}</p> : null}
        </div>

        <form onSubmit={handleSend} className="mt-3 grid grid-cols-1 gap-2 border-t border-editorial pt-3">
          <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {t('assistant.inputLabel')}
            <textarea
              rows={2}
              maxLength={MAX_MESSAGE_LENGTH}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={t('assistant.placeholder')}
              className="min-h-[44px] w-full border border-editorial bg-white px-3 font-mono text-sm text-black"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy || !draft.trim()}>
              <Send size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
              {t('assistant.send')}
            </Button>
            <Button variant="outline" onClick={() => { setMessages([]); historyRef.current = []; }}>
              {t('assistant.clear')}
            </Button>
          </div>
          <p className="font-mono text-[10px] leading-snug text-ink">
            {endpointReady ? t('assistant.aiNote') : t('assistant.localOnlyNote')}
          </p>
        </form>
      </SheetContent>
    </Sheet>
  );
}
