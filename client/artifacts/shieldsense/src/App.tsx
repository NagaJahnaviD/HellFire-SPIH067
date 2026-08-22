import { type ReactNode, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  Check,
  ChevronDown,
  CircleDot,
  Clock3,
  Eye,
  FileSearch,
  Fingerprint,
  History,
  Languages,
  Link2,
  LockKeyhole,
  Mail,
  Menu,
  MessageSquareText,
  Radar,
  ScanLine,
  ShieldCheck,
  Sparkles,
  UserRoundCheck,
  X,
} from 'lucide-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient();

type ScanResult = {
  score: number;
  verdict: 'Safe' | 'Suspicious' | 'Dangerous';
  explanation: string;
  signals: Array<{ rule_id: string; evidence: string }>;
  action: 'none' | 'warn' | 'quarantine';
  threat_intel: {
    triggered: boolean;
    evidence: string;
    detectionCount: number | null;
    source: string;
  };
};

type ActionStatus = 'pending' | 'confirmed' | 'undone';

type IconType = typeof ShieldCheck;

const navItems = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Preview', href: '#preview' },
  { label: 'Pricing', href: '#pricing' },
];

const capabilities: { icon: IconType; title: string; text: string; tag: string }[] = [
  { icon: BrainCircuit, title: 'AI investigation', text: 'A second opinion that follows the evidence, not the panic. ShieldSense connects signals across links, files, and messages in seconds.', tag: 'Reasoning engine' },
  { icon: Radar, title: 'ML threat detection', text: 'Models trained on the patterns behind impersonation, malware delivery, and social engineering — including the subtle ones.', tag: 'Pattern recognition' },
  { icon: Activity, title: 'Real-time intelligence', text: 'Fresh context from a living network of domains, senders, hashes, and campaigns. The answer keeps getting sharper.', tag: 'Always current' },
  { icon: Fingerprint, title: 'Your personal baseline', text: 'ShieldSense learns the normal shape of your digital life so it can notice the unusual without snooping on the ordinary.', tag: 'Context, privately' },
  { icon: Languages, title: 'Plain-language explanations', text: 'No opaque verdicts. Every finding comes with a clear “why” and a next best step you can actually take.', tag: 'Human-readable' },
  { icon: LockKeyhole, title: 'Confidence-gated actions', text: 'High-confidence threats are contained. Uncertain cases stay with you. Safety never depends on a guess.', tag: 'Measured response' },
];

const faqs = [
  { q: 'What can I check with ShieldSense?', a: 'Paste a link, upload a file, or forward a suspicious email. ShieldSense looks at the artifact itself, its surrounding context, and live threat signals to build an evidence-backed assessment.' },
  { q: 'Does ShieldSense store my files or emails?', a: 'No. Submitted artifacts are encrypted in transit, analyzed in an isolated environment, and automatically purged after analysis. Your personal baseline is built from privacy-preserving signals, not message content.' },
  { q: 'How is this different from a browser warning?', a: 'Browser warnings mostly react to known bad destinations. ShieldSense investigates intent and context too — including lookalike domains, unusual sender behavior, risky attachments, and the language of a request.' },
  { q: 'Can I use it with my team?', a: 'Yes. Team plans add shared scan history, lightweight case notes, permissions, and an investigation feed so everyone can make a consistent call without adding a heavy SOC workflow.' },
  { q: 'What happens when ShieldSense is uncertain?', a: 'It says so. Every verdict includes a confidence level and the evidence behind it. Medium-confidence cases are surfaced for review rather than silently allowed or blocked.' },
];

const testimonials = [
  { quote: 'It gives our people a pause button — without making them feel foolish for asking.', name: 'Mara Chen', role: 'Head of IT, Northstar Works', initials: 'MC' },
  { quote: 'The explanation is the product. I can forward the result to a client and they understand the risk in one read.', name: 'Jon Bell', role: 'Operations lead, Fieldnote', initials: 'JB' },
  { quote: 'We replaced three different “is this real?” Slack threads with one calm, useful answer.', name: 'Priya Nair', role: 'Security engineer, Lattice House', initials: 'PN' },
];

function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className={`flex items-center gap-2.5 ${light ? 'text-[#f6f1e7]' : 'text-[#172733]'}`} data-testid="link-logo">
      <span className="relative grid h-8 w-8 place-items-center rounded-[10px] bg-[#24b89e] text-[#172733]">
        <ShieldCheck size={19} strokeWidth={2.4} />
        <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#f2b85e]" />
      </span>
      <span className="text-[1.02rem] font-bold tracking-[-.04em]">Shield<span className={light ? 'text-[#24b89e]' : 'text-[#15967f]'}>Sense</span></span>
    </a>
  );
}

function Button({ children, variant = 'dark', onClick, testId, className = '' }: { children: ReactNode; variant?: 'dark' | 'teal' | 'outline' | 'light'; onClick?: () => void; testId: string; className?: string }) {
  const styles = {
    dark: 'bg-[#172733] text-[#f6f1e7] hover:bg-[#25404d]',
    teal: 'bg-[#24b89e] text-[#172733] hover:bg-[#36cdb2]',
    outline: 'border border-[#cfcabe] bg-transparent text-[#172733] hover:border-[#24b89e] hover:bg-[#eaf5f1]',
    light: 'bg-[#f6f1e7] text-[#172733] hover:bg-white',
  };
  return <button type="button" onClick={onClick} data-testid={testId} className={`group inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24b89e] focus-visible:ring-offset-2 ${styles[variant]} ${className}`}>{children}</button>;
}

function StatusBadge({ children, tone = 'teal' }: { children: ReactNode; tone?: 'teal' | 'amber' | 'red' }) {
  const tones = { teal: 'border-[#9bded0] bg-[#e8f7f3] text-[#187969]', amber: 'border-[#e7c687] bg-[#fff5dd] text-[#87601a]', red: 'border-[#e9aaa3] bg-[#fbe9e6] text-[#a34037]' };
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono-ui text-[10px] font-medium uppercase tracking-[.08em] ${tones[tone]}`}><CircleDot size={8} fill="currentColor" />{children}</span>;
}

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [annual, setAnnual] = useState(true);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [previewTab, setPreviewTab] = useState<'link' | 'email' | 'file'>('link');
  const [notice, setNotice] = useState('');
  const [email, setEmail] = useState('');
  const [scanContent, setScanContent] = useState('');
  const [scanUser, setScanUser] = useState<'userA' | 'userB'>('userA');
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [actionStatus, setActionStatus] = useState<ActionStatus>('pending');

  const feedback = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const closeMenu = () => setMenuOpen(false);

  const runDemoCheck = async () => {
    if (!scanContent.trim()) {
      feedback('Paste a message or link to run a demo check.');
      return;
    }
    setScanLoading(true);
    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'text', content: scanContent, user: scanUser }),
      });
      if (!response.ok) throw new Error('Scan request failed');
      const nextResult = await response.json() as ScanResult;
      setActionStatus('pending');
      setScanResult(nextResult);
    } catch {
      feedback('ShieldSense could not reach the scan service. Is the backend running?');
    } finally {
      setScanLoading(false);
    }
  };

  useEffect(() => {
    const preview = document.querySelector('#preview');
    const submitButton = preview?.querySelector<HTMLButtonElement>('[data-testid="button-preview-submit"]');
    if (!preview || !submitButton) return;

    const investigation = Array.from(preview.querySelectorAll<HTMLDivElement>('div')).find((element) => element.className.includes('rounded-[24px] border border-[#cad5d0]'));
    const exit = () => {
      investigation?.classList.remove('shieldsense-investigation-fullscreen');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
    const expand = () => {
      investigation?.classList.add('shieldsense-investigation-fullscreen');
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    };
    if (!document.getElementById('shieldsense-investigation-styles')) {
      const styles = document.createElement('style');
      styles.id = 'shieldsense-investigation-styles';
      styles.textContent = '.shieldsense-investigation-fullscreen{position:fixed!important;inset:0!important;z-index:80!important;width:100vw!important;max-width:none!important;height:100dvh!important;overflow-y:auto!important;border-radius:0!important;padding:clamp(.5rem,2vw,1.5rem)!important;background:#eef4ef!important}.shieldsense-investigation-exit{display:none;position:fixed;top:1rem;right:1rem;z-index:81;border:1px solid #3b5b60;border-radius:9999px;background:#172733;padding:.65rem 1rem;color:#f6f1e7;font:600 .75rem Space Grotesk,sans-serif;cursor:pointer}.shieldsense-investigation-fullscreen .shieldsense-investigation-exit{display:block}.shieldsense-investigation-exit:hover{background:#25404d}';
      document.head.append(styles);
    }
    if (investigation && !investigation.querySelector('[data-investigation-exit]')) {
      const exitButton = document.createElement('button');
      exitButton.type = 'button';
      exitButton.dataset.investigationExit = 'true';
      exitButton.className = 'shieldsense-investigation-exit';
      exitButton.textContent = 'Exit investigation';
      exitButton.addEventListener('click', exit);
      investigation.append(exitButton);
    }
    if (!document.body.dataset.investigationEscape) {
      document.body.dataset.investigationEscape = 'true';
      document.addEventListener('keydown', (event) => { if (event.key === 'Escape') exit(); });
    }

    let controls = preview.querySelector<HTMLDivElement>('[data-live-scan-controls]');
    if (!controls) {
      controls = document.createElement('div');
      controls.dataset.liveScanControls = 'true';
      controls.className = 'mt-3 flex flex-col gap-2 sm:flex-row';
      controls.innerHTML = '<input aria-label="Content to scan" class="min-w-0 flex-1 rounded-lg border border-[#cbd8d2] bg-[#f8faf5] px-3 py-2 text-xs text-[#172733] outline-none placeholder:text-[#8a9b98] focus:ring-2 focus:ring-[#24b89e]" placeholder="Paste a suspicious message or link" /><select aria-label="User baseline" class="rounded-lg border border-[#cbd8d2] bg-[#f8faf5] px-3 py-2 text-xs font-semibold text-[#53636b] outline-none focus:ring-2 focus:ring-[#24b89e]"><option value="userA">User A</option><option value="userB">User B</option></select>';
      submitButton.parentElement?.prepend(controls);
      const input = controls.querySelector<HTMLInputElement>('input')!;
      const select = controls.querySelector<HTMLSelectElement>('select')!;
      input.addEventListener('input', () => setScanContent(input.value));
      input.addEventListener('focus', expand);
      select.addEventListener('change', () => setScanUser(select.value as 'userA' | 'userB'));
    }
    const input = controls.querySelector<HTMLInputElement>('input')!;
    const select = controls.querySelector<HTMLSelectElement>('select')!;
    input.value = scanContent;
    select.value = scanUser;
    submitButton.disabled = scanLoading;
    submitButton.textContent = scanLoading ? 'Checking…' : 'Run a demo check →';
    submitButton.onclick = (event) => { event.stopPropagation(); expand(); void runDemoCheck(); };

    const resultPanel = Array.from(preview.querySelectorAll<HTMLDivElement>('div')).find((element) => element.className.includes('bg-[#172733] p-5 text-[#f6f1e7]'));
    if (resultPanel && scanResult) {
      const tone = scanResult.verdict === 'Dangerous' ? 'text-[#f28b82]' : scanResult.verdict === 'Suspicious' ? 'text-[#f2c575]' : 'text-[#59e0c6]';
      const signalRows = scanResult.signals.map((signal) => `<div class="flex gap-3"><span class="mt-0.5 shrink-0 text-[#59e0c6]">✓</span><p class="text-xs leading-5 text-[#dce9e4]">${signal.evidence}</p></div>`).join('');
      const intel = scanResult.threat_intel;
      const intelSummary = intel.triggered ? `⚠ Flagged by ${intel.detectionCount}/70 vendors` : intel.detectionCount === 0 ? '✓ Clean — 0/70 vendors flagged' : 'No prior data available';
      const intelTone = intel.triggered ? 'text-[#f28b82]' : intel.detectionCount === 0 ? 'text-[#59e0c6]' : 'text-[#dce9e4]';
      const actionCard = scanResult.verdict === 'Safe'
        ? '<div class="mt-3 rounded-xl border border-[#3b5b60] bg-[#213740] p-4"><p class="font-mono-ui text-[10px] uppercase tracking-[.13em] text-[#849a9f]">Recommended action</p><p class="mt-2 text-xs font-semibold text-[#59e0c6]">No action needed</p></div>'
        : scanResult.verdict === 'Suspicious'
          ? `<div class="mt-3 rounded-xl border border-[#654f2d] bg-[#2d2a22] p-4"><p class="font-mono-ui text-[10px] uppercase tracking-[.13em] text-[#f2c575]">Recommended action</p>${actionStatus === 'confirmed' ? '<p class="mt-2 text-xs font-semibold text-[#f2c575]">✓ Quarantined — confirmed by user</p>' : '<p class="mt-2 text-xs leading-5 text-[#dce9e4]">This item is suspicious. Review the details above before confirming quarantine.</p><button type="button" data-action-confirm class="mt-3 rounded-full bg-[#f2c575] px-4 py-2 text-xs font-semibold text-[#172733] transition-colors hover:bg-[#f8d68f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2c575]">Confirm Quarantine</button>'}</div>`
          : `<div class="mt-3 rounded-xl border border-[#7a403d] bg-[#342526] p-4"><p class="font-mono-ui text-[10px] uppercase tracking-[.13em] text-[#f28b82]">Recommended action</p>${actionStatus === 'undone' ? '<p class="mt-2 text-xs font-semibold text-[#f2c575]">Action undone — item restored</p>' : '<div class="mt-2 flex flex-wrap items-center justify-between gap-3"><p class="text-xs font-semibold text-[#f28b82]">Quarantined automatically due to high risk</p><button type="button" data-action-undo class="rounded-full border border-[#e9aaa3] px-4 py-2 text-xs font-semibold text-[#f6f1e7] transition-colors hover:bg-[#4a3031] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f28b82]">Undo</button></div>'}</div>`;
      resultPanel.innerHTML = `<div class="flex items-center justify-between"><p class="eyebrow text-[#849a9f]">Latest result</p><span class="rounded-full border border-[#9bded0] bg-[#e8f7f3] px-2.5 py-1 font-mono-ui text-[10px] text-[#187969]">${scanResult.action}</span></div><div class="mt-7 flex items-end justify-between"><div><p class="font-mono-ui text-[10px] uppercase tracking-[.13em] text-[#849a9f]">Assessment</p><h3 class="mt-2 text-3xl font-semibold tracking-[-.06em] ${tone}">${scanResult.verdict}</h3></div><div class="text-right"><p class="font-mono-ui text-[10px] uppercase tracking-[.13em] text-[#849a9f]">Confidence</p><p class="mt-1 text-2xl font-semibold text-[#59e0c6]">${scanResult.score}<span class="text-sm text-[#849a9f]"> / 100</span></p></div></div><div class="mt-7 h-1.5 overflow-hidden rounded-full bg-[#304850]"><div class="h-full rounded-full bg-[#f2b85e]" style="width:${scanResult.score}%"></div></div><p class="mt-6 text-xs leading-5 text-[#9db0af]">${scanResult.explanation}</p><div class="mt-5 rounded-xl border border-[#3b5b60] bg-[#213740] p-4"><p class="font-mono-ui text-[10px] uppercase tracking-[.13em] text-[#849a9f]">Threat Intelligence Scan</p><p class="mt-2 text-xs font-semibold ${intelTone}">${intelSummary}</p><p class="mt-1 text-xs leading-5 text-[#9db0af]">${intel.evidence}</p><p class="mt-2 font-mono-ui text-[10px] text-[#849a9f]">${intel.source}</p></div>${actionCard}<div class="mt-5 space-y-4">${signalRows || '<p class="text-xs text-[#9db0af]">No risk signals were triggered.</p>'}</div>`;
      resultPanel.querySelector<HTMLButtonElement>('[data-action-confirm]')?.addEventListener('click', () => setActionStatus('confirmed'));
      resultPanel.querySelector<HTMLButtonElement>('[data-action-undo]')?.addEventListener('click', () => setActionStatus('undone'));
    }
  }, [actionStatus, scanContent, scanLoading, scanResult, scanUser]);

  return (
    <main id="top" className="min-h-[100dvh] overflow-hidden bg-[#f6f1e7] text-[#172733]">
      {notice && <div role="status" aria-live="polite" className="fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-[#4cd0ba] bg-[#172733] px-5 py-3 text-sm text-[#f6f1e7] shadow-xl">{notice}</div>}

      <header className="absolute inset-x-0 top-0 z-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
          <Logo />
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
            {navItems.map((item) => <a key={item.href} href={item.href} className="text-[13px] font-medium text-[#53636b] transition-colors hover:text-[#172733] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24b89e] rounded-sm" data-testid={`link-nav-${item.label.toLowerCase().replaceAll(' ', '-')}`}>{item.label}</a>)}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <button type="button" onClick={() => feedback('Sign in is coming with your first protected workspace.')} className="px-3 py-2 text-sm font-semibold text-[#53636b] hover:text-[#172733] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24b89e] rounded-full" data-testid="button-sign-in">Sign in</button>
            <Button testId="button-header-start" variant="dark" onClick={() => document.querySelector('#preview')?.scrollIntoView({ behavior: 'smooth' })}>Try a scan <ArrowRight size={15} /></Button>
          </div>
          <button type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="rounded-full p-2 text-[#172733] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24b89e] md:hidden" data-testid="button-mobile-menu">{menuOpen ? <X size={23} /> : <Menu size={23} />}</button>
        </div>
        {menuOpen && <div className="mx-4 rounded-2xl border border-[#d8d2c5] bg-[#f8f4eb]/95 p-4 shadow-xl backdrop-blur md:hidden">
          <nav className="grid gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => <a key={item.href} href={item.href} onClick={closeMenu} className="rounded-xl px-3 py-3 text-sm font-semibold text-[#53636b] hover:bg-[#eaf5f1] hover:text-[#172733]" data-testid={`link-mobile-${item.label.toLowerCase().replaceAll(' ', '-')}`}>{item.label}</a>)}
          </nav>
          <Button testId="button-mobile-start" variant="dark" className="mt-3 w-full" onClick={() => { closeMenu(); document.querySelector('#preview')?.scrollIntoView({ behavior: 'smooth' }); }}>Try a scan <ArrowRight size={15} /></Button>
        </div>}
      </header>

      <section className="noise relative grid-paper px-5 pb-20 pt-32 sm:px-8 sm:pb-28 sm:pt-40 lg:px-12 lg:pt-44" aria-labelledby="hero-title">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_.95fr] lg:gap-20">
          <div className="relative z-10 max-w-2xl">
            <div className="reveal inline-flex items-center gap-2 rounded-full border border-[#c7ded8] bg-[#edf8f4] px-3 py-1.5 font-mono-ui text-[10px] uppercase tracking-[.14em] text-[#187969]"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#24b89e]" />Your calm second opinion</div>
            <h1 id="hero-title" className="reveal reveal-delay-1 mt-7 max-w-[720px] text-balance text-[clamp(3.5rem,8vw,7.3rem)] font-bold leading-[.91] tracking-[-.075em] text-[#172733]">Trust your<br /><span className="font-editorial font-normal italic text-[#15967f]">instinct.</span><br />Verify the signal.</h1>
            <p className="reveal reveal-delay-2 mt-7 max-w-lg text-lg leading-8 text-[#53636b] sm:text-xl">ShieldSense investigates suspicious links, files, and emails with the clarity of an elite security team — then explains what it found like a human.</p>
            <div className="reveal reveal-delay-3 mt-9 flex flex-col gap-3 sm:flex-row">
              <Button testId="button-hero-scan" variant="teal" onClick={() => document.querySelector('#preview')?.scrollIntoView({ behavior: 'smooth' })}>Check something suspicious <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></Button>
              <Button testId="button-hero-demo" variant="outline" onClick={() => document.querySelector('#preview')?.scrollIntoView({ behavior: 'smooth' })}><Eye size={16} /> See how it works</Button>
            </div>
            <div className="reveal reveal-delay-4 mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#718087]">
              <span className="flex items-center gap-2"><LockKeyhole size={14} className="text-[#15967f]" /> Private by default</span>
              <span className="flex items-center gap-2"><Clock3 size={14} className="text-[#15967f]" /> Results in seconds</span>
            </div>
          </div>
          <div className="relative z-10 lg:pt-5">
            <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full border border-[#a8dacf] opacity-70" />
            <div className="absolute -bottom-10 -left-10 h-24 w-24 rounded-full border border-[#e1bb73] opacity-60" />
            <div className="relative overflow-hidden rounded-[24px] border border-[#33515a] bg-[#1b303a] shadow-2xl">
              <div className="scan-line absolute left-0 right-0 top-0 z-20 h-px bg-[#59e0c6] shadow-[0_0_18px_rgba(89,224,198,.85)]" />
              <div className="flex items-center justify-between border-b border-[#38515a] px-5 py-4">
                <div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[#2d4a52] text-[#59e0c6]"><ScanLine size={15} /></span><span className="font-mono-ui text-[11px] uppercase tracking-[.14em] text-[#cad8d7]">Investigation / 0427</span></div>
                <span className="flex items-center gap-1.5 font-mono-ui text-[10px] text-[#74d8be]"><span className="h-1.5 w-1.5 rounded-full bg-[#59e0c6]" /> Live</span>
              </div>
              <div className="p-5 sm:p-7">
                <div className="rounded-xl border border-[#38515a] bg-[#162830] p-4">
                  <div className="flex items-start gap-3"><Link2 size={16} className="mt-0.5 shrink-0 text-[#f2b85e]" /><div className="min-w-0"><p className="font-mono-ui text-[10px] uppercase tracking-[.12em] text-[#849a9f]">Submitted link</p><p className="mt-1 truncate text-sm text-[#e4ece8]">secure-docs-review.com/sign-in</p></div></div>
                </div>
                <div className="my-7 flex items-center gap-3"><span className="font-mono-ui text-[10px] uppercase tracking-[.16em] text-[#849a9f]">Signal map</span><span className="signal-line h-px flex-1 bg-[#3c6a6b]" /></div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#38515a] bg-[#213740] p-4"><p className="font-mono-ui text-[10px] uppercase tracking-[.12em] text-[#849a9f]">Verdict</p><div className="mt-3 flex items-center gap-2 text-[#f2c575]"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#654f2d]"><Activity size={14} /></span><span className="text-sm font-semibold">Needs review</span></div></div>
                  <div className="rounded-xl border border-[#38515a] bg-[#213740] p-4"><p className="font-mono-ui text-[10px] uppercase tracking-[.12em] text-[#849a9f]">Confidence</p><div className="mt-3 flex items-end gap-2"><span className="text-2xl font-semibold text-[#e4ece8]">78</span><span className="mb-1 font-mono-ui text-xs text-[#74d8be]">/ 100</span></div></div>
                </div>
                <div className="mt-3 rounded-xl border border-[#38515a] bg-[#213740] p-4"><div className="flex items-center gap-2 text-xs font-medium text-[#dbe7e3]"><MessageSquareText size={14} className="text-[#59e0c6]" /> Why this matters</div><p className="mt-2 text-sm leading-6 text-[#aebfbd]">The domain is 11 days old and mimics a service you use. The request matches a current credential-harvesting campaign.</p></div>
                <div className="mt-5 flex items-center justify-between"><span className="font-mono-ui text-[10px] text-[#849a9f]">3 live sources checked</span><button type="button" onClick={() => feedback('Investigation copied to your clipboard.')} className="text-xs font-semibold text-[#59e0c6] hover:text-[#a4f3e3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59e0c6] rounded" data-testid="button-copy-investigation">Copy report <ArrowRight size={12} className="ml-1 inline" /></button></div>
              </div>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-20 flex max-w-7xl flex-col gap-6 border-t border-[#d8d2c5] pt-6 sm:flex-row sm:items-center sm:justify-between"><p className="eyebrow text-[#718087]">A quieter way to stay ahead</p><div className="flex flex-wrap gap-x-7 gap-y-3 text-xs text-[#718087]"><span className="flex items-center gap-2"><ShieldCheck size={14} className="text-[#15967f]" /> Built for humans, teams, and the in-between</span><span className="flex items-center gap-2"><LockKeyhole size={14} className="text-[#15967f]" /> No data sold. Ever.</span></div></div>
      </section>

      <section className="bg-[#172733] px-5 py-14 text-[#f6f1e7] sm:px-8 lg:px-12" aria-label="Trust signals">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[.8fr_1.2fr] md:items-center"><p className="max-w-xs text-sm leading-6 text-[#a9bdbb]">Security that earns trust in the moments when a gut feeling is not enough.</p><div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-4"><div><p className="text-3xl font-semibold tracking-[-.05em] text-[#59e0c6]">42.8k</p><p className="mt-1 font-mono-ui text-[10px] uppercase tracking-[.12em] text-[#80969b]">signals checked</p></div><div><p className="text-3xl font-semibold tracking-[-.05em] text-[#f2c575]">96.4%</p><p className="mt-1 font-mono-ui text-[10px] uppercase tracking-[.12em] text-[#80969b]">useful first calls</p></div><div><p className="text-3xl font-semibold tracking-[-.05em] text-[#f6f1e7]">8.6 sec</p><p className="mt-1 font-mono-ui text-[10px] uppercase tracking-[.12em] text-[#80969b]">median analysis</p></div><div><p className="text-3xl font-semibold tracking-[-.05em] text-[#f6f1e7]">0</p><p className="mt-1 font-mono-ui text-[10px] uppercase tracking-[.12em] text-[#80969b]">data sold</p></div></div></div>
      </section>

      <section id="how-it-works" className="px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
        <div className="mx-auto max-w-7xl"><div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]"><div><p className="eyebrow text-[#15967f]">How it works</p><h2 className="mt-5 max-w-md text-4xl font-semibold leading-[1.02] tracking-[-.06em] sm:text-6xl">A good answer has a trail behind it.</h2><p className="mt-6 max-w-sm leading-7 text-[#64747a]">Not just “safe” or “unsafe.” ShieldSense shows its work, weighs uncertainty, and helps you decide what happens next.</p><Button testId="button-how-works" variant="outline" className="mt-8" onClick={() => document.querySelector('#preview')?.scrollIntoView({ behavior: 'smooth' })}>See it in action <ArrowRight size={15} /></Button></div><div className="grid gap-3 sm:grid-cols-3">{[{ n: '01', title: 'Send the signal', text: 'Paste, upload, or forward whatever made you pause.' }, { n: '02', title: 'We investigate', text: 'Models correlate context, reputation, behavior, and live intel.' }, { n: '03', title: 'You stay in control', text: 'Get a clear verdict, confidence, and a next best action.' }].map((step) => <div key={step.n} className="group border-t border-[#d8d2c5] pt-5 transition-transform duration-300 hover:-translate-y-1"><span className="font-mono-ui text-xs text-[#f2b85e]">{step.n}</span><h3 className="mt-16 text-xl font-semibold tracking-[-.03em]">{step.title}</h3><p className="mt-3 text-sm leading-6 text-[#64747a]">{step.text}</p><div className="mt-8 h-1 w-10 bg-[#24b89e] transition-all duration-300 group-hover:w-20" /></div>)}</div></div></div>
      </section>

      <section id="capabilities" className="bg-[#e8f0eb] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
        <div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><p className="eyebrow text-[#15967f]">Inside the shield</p><h2 className="mt-5 max-w-xl text-4xl font-semibold leading-[1.02] tracking-[-.06em] sm:text-6xl">Quietly serious<br /><span className="font-editorial font-normal italic text-[#15967f]">about the details.</span></h2></div><p className="max-w-sm text-sm leading-6 text-[#64747a]">The capability is not the clever model. It is the clarity you have when the model knows what it does not know.</p></div><div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-[#c9d9d0] bg-[#c9d9d0] md:grid-cols-2 lg:grid-cols-3">{capabilities.map((item, index) => { const Icon = item.icon; return <article key={item.title} className="group bg-[#edf4ef] p-7 transition-colors duration-300 hover:bg-[#f6f1e7] sm:p-9" data-testid={`card-capability-${index}`}><div className="flex items-start justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#d7ebe4] text-[#15967f] transition-transform duration-300 group-hover:-rotate-6"><Icon size={20} /></span><span className="font-mono-ui text-[10px] uppercase tracking-[.12em] text-[#8a9b98]">{item.tag}</span></div><h3 className="mt-14 text-xl font-semibold tracking-[-.035em]">{item.title}</h3><p className="mt-3 text-sm leading-6 text-[#64747a]">{item.text}</p></article>; })}</div></div>
      </section>

      <section id="preview" className="px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
        <div className="mx-auto max-w-7xl"><div className="grid gap-14 lg:grid-cols-[.75fr_1.25fr] lg:items-center"><div><p className="eyebrow text-[#15967f]">Product preview</p><h2 className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-.06em] sm:text-6xl">Your next move,<br /><span className="font-editorial font-normal italic text-[#15967f]">made clearer.</span></h2><p className="mt-6 max-w-md leading-7 text-[#64747a]">A focused workspace for the split second between “this feels off” and knowing what to do about it.</p><div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Scan input types">{(['link', 'email', 'file'] as const).map((tab) => <button type="button" key={tab} role="tab" aria-selected={previewTab === tab} onClick={() => setPreviewTab(tab)} className={`rounded-full px-4 py-2 font-mono-ui text-[10px] uppercase tracking-[.13em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24b89e] ${previewTab === tab ? 'bg-[#172733] text-[#f6f1e7]' : 'border border-[#d8d2c5] text-[#718087] hover:border-[#24b89e]'}`} data-testid={`tab-preview-${tab}`}>{tab === 'link' ? <Link2 size={13} className="mr-1.5 inline" /> : tab === 'email' ? <Mail size={13} className="mr-1.5 inline" /> : <FileSearch size={13} className="mr-1.5 inline" />}{tab}</button>)}</div></div><div className="rounded-[24px] border border-[#cad5d0] bg-[#eef4ef] p-2 shadow-[0_20px_60px_rgba(23,39,51,.10)] sm:p-3"><div className="overflow-hidden rounded-[18px] border border-[#d3ded8] bg-[#f8faf5]"><div className="flex items-center justify-between border-b border-[#d3ded8] px-5 py-4"><div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[#172733] text-[#59e0c6]"><ShieldCheck size={15} /></span><span className="font-semibold tracking-[-.02em]">New investigation</span></div><span className="font-mono-ui text-[10px] uppercase tracking-[.13em] text-[#8a9b98]">Private session</span></div><div className="grid gap-0 lg:grid-cols-[1fr_1.05fr]"><div className="border-b border-[#d3ded8] p-5 sm:p-8 lg:border-b-0 lg:border-r"><p className="eyebrow text-[#8a9b98]">What would you like checked?</p><div className="mt-5 rounded-xl border border-[#cbd8d2] bg-[#f6f1e7] p-4"><div className="flex gap-3"><span className="mt-0.5 text-[#15967f]">{previewTab === 'link' ? <Link2 size={16} /> : previewTab === 'email' ? <Mail size={16} /> : <FileSearch size={16} />}</span><div className="flex-1"><p className="text-xs font-semibold text-[#172733]">{previewTab === 'link' ? 'Paste a suspicious link' : previewTab === 'email' ? 'Forward a suspicious email' : 'Upload a suspicious file'}</p><p className="mt-1 text-xs text-[#8a9b98]">{previewTab === 'link' ? 'https://...' : previewTab === 'email' ? 'sender@inbox.com' : 'PDF, DOCX, ZIP up to 25 MB'}</p></div></div></div><div className="mt-3 rounded-xl border border-dashed border-[#b8cbc3] p-5 text-center"><p className="text-xs text-[#718087]">{previewTab === 'file' ? 'Drop a file here or browse your device' : 'or paste from your clipboard'}</p><button type="button" onClick={() => feedback(`Demo ${previewTab} input ready — connect your first signal to continue.`)} className="mt-4 rounded-full bg-[#d9eee8] px-4 py-2 text-xs font-semibold text-[#187969] hover:bg-[#c8e7de] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24b89e]" data-testid="button-preview-submit">Run a demo check <ArrowRight size={13} className="ml-1 inline" /></button></div><div className="mt-5 flex items-center gap-2 text-[11px] text-[#8a9b98]"><LockKeyhole size={13} className="text-[#15967f]" /> Encrypted and deleted after analysis</div></div><div className="bg-[#172733] p-5 text-[#f6f1e7] sm:p-8"><div className="flex items-center justify-between"><p className="eyebrow text-[#849a9f]">Latest result</p><StatusBadge>Monitored</StatusBadge></div><div className="mt-7 flex items-end justify-between"><div><p className="font-mono-ui text-[10px] uppercase tracking-[.13em] text-[#849a9f]">Assessment</p><h3 className="mt-2 text-3xl font-semibold tracking-[-.06em] text-[#f2c575]">Needs review</h3></div><div className="text-right"><p className="font-mono-ui text-[10px] uppercase tracking-[.13em] text-[#849a9f]">Confidence</p><p className="mt-1 text-2xl font-semibold text-[#59e0c6]">78<span className="text-sm text-[#849a9f]"> / 100</span></p></div></div><div className="mt-7 h-1.5 overflow-hidden rounded-full bg-[#304850]"><div className="h-full w-[78%] rounded-full bg-[#f2b85e]" /></div><div className="mt-7 space-y-4"><div className="flex gap-3"><Check size={15} className="mt-0.5 shrink-0 text-[#59e0c6]" /><div><p className="text-xs font-semibold">Domain age is unusual</p><p className="mt-1 text-xs leading-5 text-[#9db0af]">Registered 11 days ago; this is atypical for the service it imitates.</p></div></div><div className="flex gap-3"><Check size={15} className="mt-0.5 shrink-0 text-[#59e0c6]" /><div><p className="text-xs font-semibold">Language matches a live campaign</p><p className="mt-1 text-xs leading-5 text-[#9db0af]">Urgency and credential request mirror recent credential-harvesting activity.</p></div></div><div className="flex gap-3"><Check size={15} className="mt-0.5 shrink-0 text-[#59e0c6]" /><div><p className="text-xs font-semibold">No known payload detected</p><p className="mt-1 text-xs leading-5 text-[#9db0af]">The page is active, but no malware was found in this check.</p></div></div></div><button type="button" onClick={() => feedback('Your investigation report is ready to share.')} className="mt-8 flex w-full items-center justify-between rounded-xl border border-[#3b5b60] px-4 py-3 text-left text-xs font-semibold text-[#dce9e4] transition-colors hover:border-[#59e0c6] hover:bg-[#213740] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59e0c6]" data-testid="button-share-report">Share this report <ArrowRight size={14} className="text-[#59e0c6]" /></button></div></div></div></div></div></div>
      </section>

      <section className="bg-[#f0e7d5] px-5 py-24 sm:px-8 sm:py-28 lg:px-12">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.1fr_.9fr] lg:items-end"><div><p className="eyebrow text-[#a87620]">For people and teams</p><h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.02] tracking-[-.06em] sm:text-6xl">Your instincts are data, too.</h2><p className="mt-6 max-w-xl text-lg leading-8 text-[#64747a]">The email that uses a different sign-off. The invoice that arrives from a new domain. The familiar voice asking for one unusual thing. Your baseline helps ShieldSense spot the edges.</p></div><div className="border-l border-[#d8c9ae] pl-7"><div className="flex items-center gap-3"><UserRoundCheck size={22} className="text-[#a87620]" /><p className="font-semibold">Personal baseline analysis</p></div><p className="mt-4 text-sm leading-6 text-[#64747a]">Built from patterns, not content. ShieldSense learns what normal looks like for you, then flags meaningful deviations with context.</p><div className="mt-6 flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-[#24b89e]" /><span className="font-mono-ui text-[10px] uppercase tracking-[.13em] text-[#718087]">Private signal processing</span></div></div></div>
      </section>

      <section id="pricing" className="px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
        <div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-end"><div><p className="eyebrow text-[#15967f]">Pricing</p><h2 className="mt-5 text-4xl font-semibold tracking-[-.06em] sm:text-6xl">Clear protection.<br /><span className="font-editorial font-normal italic text-[#15967f]">No lock-in.</span></h2></div><div className="flex items-center gap-3 self-start rounded-full border border-[#d8d2c5] bg-[#eee9df] p-1 sm:self-end"><button type="button" onClick={() => setAnnual(false)} className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${!annual ? 'bg-[#172733] text-[#f6f1e7]' : 'text-[#718087]'}`} data-testid="button-billing-monthly">Monthly</button><button type="button" onClick={() => setAnnual(true)} className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${annual ? 'bg-[#172733] text-[#f6f1e7]' : 'text-[#718087]'}`} data-testid="button-billing-annual">Annual <span className="ml-1 text-[#24b89e]">−20%</span></button></div></div><div className="mt-14 grid gap-4 lg:grid-cols-3"><article className="rounded-2xl border border-[#d8d2c5] p-7 sm:p-9"><p className="eyebrow text-[#718087]">Personal</p><h3 className="mt-5 text-2xl font-semibold">For your digital life.</h3><p className="mt-3 min-h-12 text-sm leading-6 text-[#64747a]">A steady second opinion for the things that land in your inbox.</p><p className="mt-8 text-4xl font-semibold tracking-[-.06em]">${annual ? '8' : '10'}<span className="font-mono-ui text-xs font-normal tracking-normal text-[#8a9b98]"> / month</span></p><Button testId="button-pricing-personal" variant="outline" className="mt-8 w-full" onClick={() => feedback('Personal protection is ready for your first scan.')}>Start personal <ArrowRight size={15} /></Button><ul className="mt-8 space-y-3 text-sm text-[#64747a]">{['30 investigations / month', 'Link, file, and email checks', 'Plain-language reports', '7-day scan history'].map((f) => <li key={f} className="flex items-center gap-2"><Check size={15} className="text-[#15967f]" />{f}</li>)}</ul></article><article className="relative rounded-2xl border-2 border-[#24b89e] bg-[#eaf5f1] p-7 shadow-[0_18px_40px_rgba(36,184,158,.12)] sm:p-9"><span className="absolute right-6 top-6 rounded-full bg-[#f2b85e] px-2.5 py-1 font-mono-ui text-[9px] font-semibold uppercase tracking-[.12em] text-[#172733]">Most chosen</span><p className="eyebrow text-[#15967f]">Team</p><h3 className="mt-5 text-2xl font-semibold">For a calmer org.</h3><p className="mt-3 min-h-12 text-sm leading-6 text-[#64747a]">Shared context for the people who keep your work moving.</p><p className="mt-8 text-4xl font-semibold tracking-[-.06em]">${annual ? '24' : '30'}<span className="font-mono-ui text-xs font-normal tracking-normal text-[#8a9b98]"> / seat / month</span></p><Button testId="button-pricing-team" variant="teal" className="mt-8 w-full" onClick={() => feedback('Your team workspace is ready to configure.')}>Start team workspace <ArrowRight size={15} /></Button><ul className="mt-8 space-y-3 text-sm text-[#53636b]">{['Unlimited team investigations', 'Shared history and case notes', 'Personal baselines for everyone', 'Priority intelligence updates'].map((f) => <li key={f} className="flex items-center gap-2"><Check size={15} className="text-[#15967f]" />{f}</li>)}</ul></article><article className="rounded-2xl border border-[#d8d2c5] bg-[#172733] p-7 text-[#f6f1e7] sm:p-9"><p className="eyebrow text-[#849a9f]">Studio</p><h3 className="mt-5 text-2xl font-semibold">For security teams.</h3><p className="mt-3 min-h-12 text-sm leading-6 text-[#a9bdbb]">Make a trustworthy first call available across your whole company.</p><p className="mt-8 text-4xl font-semibold tracking-[-.06em]">Let’s talk</p><Button testId="button-pricing-studio" variant="light" className="mt-8 w-full" onClick={() => feedback('We’ll bring a security specialist into the conversation.')}>Talk to us <ArrowRight size={15} /></Button><ul className="mt-8 space-y-3 text-sm text-[#a9bdbb]">{['Everything in Team', 'SSO and SCIM provisioning', 'API access and webhooks', 'Custom retention controls'].map((f) => <li key={f} className="flex items-center gap-2"><Check size={15} className="text-[#59e0c6]" />{f}</li>)}</ul></article></div></div>
      </section>

      <section className="border-y border-[#d8d2c5] bg-[#f0ede5] px-5 py-24 sm:px-8 lg:px-12"><div className="mx-auto max-w-7xl"><div className="flex items-center justify-between"><p className="eyebrow text-[#15967f]">A few words from the field</p><span className="font-mono-ui text-[10px] text-[#8a9b98]">01 — 03</span></div><div className="mt-12 grid gap-5 lg:grid-cols-3">{testimonials.map((item, index) => <figure key={item.name} className={`rounded-2xl p-7 sm:p-9 ${index === 1 ? 'bg-[#172733] text-[#f6f1e7]' : 'border border-[#d8d2c5] bg-[#f8f5ed]'}`}><div className="flex gap-1 text-[#f2b85e]"><Sparkles size={14} /><Sparkles size={14} /><Sparkles size={14} /></div><blockquote className="mt-8 text-xl leading-8 tracking-[-.025em]">“{item.quote}”</blockquote><figcaption className="mt-12 flex items-center gap-3"><span className={`grid h-9 w-9 place-items-center rounded-full font-mono-ui text-[10px] ${index === 1 ? 'bg-[#2d4a52] text-[#59e0c6]' : 'bg-[#d9eee8] text-[#187969]'}`}>{item.initials}</span><span><span className="block text-sm font-semibold">{item.name}</span><span className={`mt-0.5 block text-xs ${index === 1 ? 'text-[#9db0af]' : 'text-[#8a9b98]'}`}>{item.role}</span></span></figcaption></figure>)}</div></div></section>

      <section id="faq" className="px-5 py-24 sm:px-8 sm:py-32 lg:px-12"><div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[.72fr_1.28fr]"><div><p className="eyebrow text-[#15967f]">Questions, answered</p><h2 className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-.06em] sm:text-6xl">No mystery<br /><span className="font-editorial font-normal italic text-[#15967f]">in the machinery.</span></h2><p className="mt-6 max-w-sm text-sm leading-6 text-[#64747a]">Still curious? We like that. Reach a real person at hello@shieldsense.io.</p></div><div className="border-t border-[#d8d2c5]">{faqs.map((faq, index) => <div key={faq.q} className="border-b border-[#d8d2c5]"><button type="button" onClick={() => setFaqOpen(faqOpen === index ? null : index)} aria-expanded={faqOpen === index} className="flex w-full items-center justify-between gap-6 py-6 text-left text-base font-semibold tracking-[-.02em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24b89e] focus-visible:ring-offset-2" data-testid={`button-faq-${index}`}><span>{faq.q}</span><ChevronDown size={18} className={`shrink-0 text-[#15967f] transition-transform duration-300 ${faqOpen === index ? 'rotate-180' : ''}`} /></button><div className={`grid transition-[grid-template-rows,opacity] duration-300 ${faqOpen === index ? 'grid-rows-[1fr] pb-6 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}><p className="overflow-hidden max-w-2xl text-sm leading-6 text-[#64747a]">{faq.a}</p></div></div>)}</div></div></section>

      <section className="px-5 pb-24 sm:px-8 lg:px-12"><div className="noise relative mx-auto max-w-7xl overflow-hidden rounded-[26px] bg-[#1c3b43] px-7 py-14 text-[#f6f1e7] sm:px-14 sm:py-20"><div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border border-[#3d6970]" /><div className="absolute -right-4 -top-8 h-48 w-48 rounded-full border border-[#3d6970]" /><div className="relative max-w-2xl"><p className="eyebrow text-[#59e0c6]">Your next confident click</p><h2 className="mt-5 text-4xl font-semibold leading-[1] tracking-[-.06em] sm:text-6xl">When something feels off,<br /><span className="font-editorial font-normal italic text-[#59e0c6]">check it.</span></h2><p className="mt-6 max-w-lg leading-7 text-[#b7cbc6]">Join people building a more thoughtful internet, one clear decision at a time.</p><div className="mt-8 flex flex-col gap-3 sm:flex-row"><Button testId="button-final-start" variant="teal" onClick={() => document.querySelector('#preview')?.scrollIntoView({ behavior: 'smooth' })}>Run your first check <ArrowRight size={16} /></Button><Button testId="button-final-contact" variant="light" onClick={() => feedback('Thanks — a ShieldSense guide will be in touch.')}>Talk to a human</Button></div></div></div></section>

      <footer className="bg-[#172733] px-5 pb-8 pt-16 text-[#f6f1e7] sm:px-8 lg:px-12"><div className="mx-auto max-w-7xl"><div className="grid gap-12 lg:grid-cols-[1.2fr_.8fr_.8fr_1.2fr]"><div><Logo light /><p className="mt-6 max-w-xs text-sm leading-6 text-[#9db0af]">An intelligent second opinion for the moments that deserve one.</p><div className="mt-8 flex items-center gap-2 font-mono-ui text-[10px] uppercase tracking-[.12em] text-[#59e0c6]"><span className="h-1.5 w-1.5 rounded-full bg-[#59e0c6]" /> Systems operational</div></div><div><p className="eyebrow text-[#849a9f]">Explore</p><div className="mt-5 grid gap-3 text-sm text-[#b7cbc6]"><a href="#how-it-works" className="hover:text-[#59e0c6]" data-testid="link-footer-how">How it works</a><a href="#capabilities" className="hover:text-[#59e0c6]" data-testid="link-footer-capabilities">Capabilities</a><a href="#pricing" className="hover:text-[#59e0c6]" data-testid="link-footer-pricing">Pricing</a><a href="#faq" className="hover:text-[#59e0c6]" data-testid="link-footer-faq">FAQ</a></div></div><div><p className="eyebrow text-[#849a9f]">Company</p><div className="mt-5 grid gap-3 text-sm text-[#b7cbc6]"><button type="button" onClick={() => feedback('About ShieldSense is on its way.')} className="w-fit hover:text-[#59e0c6]" data-testid="button-footer-about">About</button><button type="button" onClick={() => feedback('We’re building with care. Check back for open roles.')} className="w-fit hover:text-[#59e0c6]" data-testid="button-footer-careers">Careers</button><button type="button" onClick={() => feedback('Security details are available in our trust center.')} className="w-fit hover:text-[#59e0c6]" data-testid="button-footer-security">Security</button></div></div><div><p className="eyebrow text-[#849a9f]">The useful kind of update</p><p className="mt-5 text-sm leading-6 text-[#b7cbc6]">Occasional notes on staying sharp online. No fear-bait.</p><form className="mt-4 flex border-b border-[#48636a] pb-2" onSubmit={(event) => { event.preventDefault(); if (email.trim()) { feedback('You’re on the list. Watch your inbox.'); setEmail(''); } }}><label htmlFor="footer-email" className="sr-only">Email address</label><input id="footer-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@domain.com" className="min-w-0 flex-1 bg-transparent text-sm text-[#f6f1e7] outline-none placeholder:text-[#718b8d]" data-testid="input-footer-email" /><button type="submit" aria-label="Subscribe to updates" className="text-[#59e0c6] hover:text-[#a4f3e3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#59e0c6] rounded" data-testid="button-footer-subscribe"><ArrowRight size={18} /></button></form></div></div><div className="mt-16 flex flex-col gap-4 border-t border-[#304c55] pt-6 text-[11px] text-[#718b8d] sm:flex-row sm:items-center sm:justify-between"><p>© 2025 ShieldSense, Inc.</p><div className="flex gap-5"><button type="button" onClick={() => feedback('Privacy is a product principle, not a footer link.')} className="hover:text-[#59e0c6]" data-testid="button-footer-privacy">Privacy</button><button type="button" onClick={() => feedback('Terms are being written in plain language.')} className="hover:text-[#59e0c6]" data-testid="button-footer-terms">Terms</button><span>Made for clearer decisions.</span></div></div></div></footer>
    </main>
  );
}

function Router() {
  return <RoutedErrorBoundary><Switch><Route path="/" component={Home} /><Route component={NotFound} /></Switch></RoutedErrorBoundary>;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter><Toaster /></TooltipProvider></QueryClientProvider>;
}

export default App;
