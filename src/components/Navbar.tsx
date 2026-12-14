import { useState } from 'react';
import { Menu, ShieldCheck, X } from 'lucide-react';

interface NavbarProps {
  activeSection: 'home' | 'analyzer' | 'history';
  onNavigate: (target: 'home' | 'analyzer' | 'history', anchorId?: string) => void;
  historyCount: number;
}

export function Navbar({ activeSection, onNavigate, historyCount }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (target: 'home' | 'analyzer' | 'history', anchorId?: string) => {
    setMobileOpen(false);
    onNavigate(target, anchorId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0A1628]/95 backdrop-blur-md text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 rounded-md"
        >
          <ShieldCheck className="h-5 w-5 text-cyan-400 shrink-0" aria-hidden="true" />
          <span className="font-display text-lg font-semibold tracking-tight text-white">
            TruthLens AI
          </span>
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          <button
            type="button"
            onClick={() => handleLink('analyzer')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white hover:underline underline-offset-8 decoration-cyan-400 ${
              activeSection === 'analyzer' ? 'text-white underline decoration-cyan-400' : ''
            }`}
          >
            Analyzer
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'how-it-works')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white hover:underline underline-offset-8 decoration-cyan-400"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'features')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-white hover:underline underline-offset-8 decoration-cyan-400"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => handleLink('history')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white hover:underline underline-offset-8 decoration-cyan-400 tabular-nums ${
              activeSection === 'history' ? 'text-white underline decoration-cyan-400' : ''
            }`}
          >
            {historyCount > 0 ? `History (${historyCount})` : 'History'}
          </button>
        </nav>

        {/* Zone 3: 1 Primary CTA button + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('analyzer')}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap shrink-0"
          >
            Verify Claim
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-slate-700 p-2 text-slate-200 hover:bg-slate-800"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0A1628] px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => handleLink('analyzer')}
            className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-100 hover:bg-slate-800/70"
          >
            Fact-Check Analyzer
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'how-it-works')}
            className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-300 hover:bg-slate-800/70"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'features')}
            className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-300 hover:bg-slate-800/70"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => handleLink('history')}
            className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-300 hover:bg-slate-800/70 tabular-nums"
          >
            Analysis History {historyCount > 0 ? `(${historyCount})` : ''}
          </button>
        </div>
      )}
    </header>
  );
}
