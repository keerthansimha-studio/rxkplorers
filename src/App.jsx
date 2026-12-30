import { Coffee, GraduationCap, MapPin, Menu, ShieldAlert, Wallet } from 'lucide-react';
import { Badge } from './components/ui/Badge.jsx';
import { Button } from './components/ui/Button.jsx';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from './components/ui/Card.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/Tabs.jsx';

const PALETTE = [
  { name: 'White', hex: '#FFFFFF', className: 'bg-white border-ink' },
  { name: 'Cream', hex: '#F6F1E7', className: 'bg-cream border-ink' },
  { name: 'Black', hex: '#0E0E0E', className: 'bg-black border-editorial' },
  { name: 'Yellow', hex: '#FFD400', className: 'bg-yellow border-black' },
  { name: 'Muted Ink', hex: '#4A473F', className: 'bg-ink border-editorial' },
  { name: 'Editorial Border', hex: '#1C1C1C', className: 'bg-editorial border-black' }
];

const FONTS = [
  { name: 'Syne 700/800', className: 'font-display font-bold', sample: 'MBBS Russia. Decided.' },
  { name: 'Inter 200/300/400', className: 'font-body font-light', sample: 'Honest figures, plain rules, verified sources.' },
  { name: 'JetBrains Mono 300/500', className: 'font-mono font-medium', sample: '1 RUB = 92.50 INR (LIVE)' }
];

const NAV_ITEMS = [
  { label: 'Route', icon: MapPin },
  { label: 'Budget', icon: Wallet },
  { label: 'Safety', icon: ShieldAlert },
  { label: 'Campus', icon: GraduationCap }
];

const ROADMAP = [
  'Phase U1 — 3D hero, motion, core section migration',
  'Phase U2 — calculators, maps, live FX, search, tour',
  'Phase U3 — galleries, reviews, English/Hindi toggle',
  'Phase U4 — lead capture, uploads, chat, portal hooks',
  'Phase U5 — legal, SEO, analytics placeholders, audit'
];

export default function App() {
  return (
    <div className="min-h-screen bg-white text-black">
      <header className="sticky top-0 z-40 border-b border-editorial bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <a href="#top" className="flex items-center gap-2 border-b-2 border-yellow pb-1">
            <Coffee className="h-5 w-5" aria-hidden="true" />
            <span className="font-display text-lg font-extrabold tracking-tight">RxKplorers</span>
          </a>
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 sm:flex">
            {NAV_ITEMS.map(({ label, icon: Icon }) => (
              <a
                key={label}
                href={`#${label.toLowerCase()}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 px-3 font-mono text-sm text-ink hover:text-black"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </a>
            ))}
          </nav>
          <Button variant="outline" size="icon" className="sm:hidden" aria-label="Open menu">
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-5 py-10">
        <section className="border border-editorial bg-black p-8 text-cream">
          <Badge variant="default">V2 FOUNDATION / PHASE U0</Badge>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            MBBS Russia. Decided.
          </h1>
          <p className="mt-4 max-w-2xl font-body font-light text-cream">
            The React rebuild starts here: same six honest colors, same plain-terms rules, same
            sample-data discipline. Calculators, maps, and the counselor arrive layer by layer.
          </p>
        </section>

        <section id="budget" className="mt-10" aria-labelledby="palette-title">
          <h2 id="palette-title" className="font-display text-2xl font-bold">The six approved colors</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {PALETTE.map(({ name, hex, className }) => (
              <li key={hex} className={`${className} p-4`}>
                <div className="font-mono text-xs font-medium">{hex}</div>
                <div className="font-body text-sm font-light">{name}</div>
              </li>
            ))}
          </ul>
          <p className="mt-3 font-body text-sm font-light text-ink">
            Yellow text never sits on white or cream; yellow fills carry black ink only.
          </p>
        </section>

        <section className="mt-10" aria-labelledby="type-title">
          <h2 id="type-title" className="font-display text-2xl font-bold">Type system</h2>
          <div className="mt-4 divide-y divide-ink/40 border border-editorial">
            {FONTS.map(({ name, className, sample }) => (
              <div key={name} className="flex flex-wrap items-baseline justify-between gap-2 p-4">
                <span className="font-mono text-xs text-ink">{name}</span>
                <span className={`${className} text-xl`}>{sample}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10" aria-labelledby="components-title">
          <h2 id="components-title" className="font-display text-2xl font-bold">Accessible primitives online</h2>
          <Tabs defaultValue="buttons" className="mt-4">
            <TabsList aria-label="Component previews">
              <TabsTrigger value="buttons">Buttons</TabsTrigger>
              <TabsTrigger value="cards">Cards</TabsTrigger>
            </TabsList>
            <TabsContent value="buttons">
              <Card>
                <CardHeader>
                  <CardTitle>Button variants</CardTitle>
                  <CardDescription>Yellow pairs with black ink everywhere.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-3">
                  <Button>Primary</Button>
                  <Button variant="ink">Ink</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="cards">
              <Card>
                <CardHeader>
                  <CardTitle>Card component</CardTitle>
                  <CardDescription>Editorial border, cream headings, mono stats.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Badge variant="ink">SAMPLE DATA</Badge>
                  <p className="mt-3 font-body text-sm font-light">
                    Radix Dialog, Tabs, and Sheet back the future calculators, lead forms, and parent tour.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>

        <section className="mt-10" aria-labelledby="roadmap-title">
          <h2 id="roadmap-title" className="font-display text-2xl font-bold">V2 rollout plan</h2>
          <ol className="mt-4 list-decimal space-y-2 border-l-2 border-yellow pl-5 font-body font-light">
            {ROADMAP.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-editorial bg-cream">
        <div className="mx-auto max-w-6xl px-5 py-6 font-mono text-xs text-ink">
          RXKPLORERS V2 · PHASE U0 · SAMPLE DATA THROUGHOUT · VERIFY CURRENT CYCLES BEFORE PAYMENTS
        </div>
      </footer>
    </div>
  );
}
