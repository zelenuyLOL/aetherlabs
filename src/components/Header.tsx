import { Menu, X } from 'lucide-react';
import { useState } from 'react';

const NAV_LINKS = [
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#interactive-lab', label: 'Interactive Lab' },
  { href: '#case-studies', label: 'Case Studies' },
  { href: '#request-demo', label: 'Request Demo' },
] as const;

interface HeaderProps {
  onBookDemo: () => void;
}

export function Header({ onBookDemo }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  const handleDemoClick = () => {
    setMenuOpen(false);
    onBookDemo();
  };

  return (
    <header className="fixed top-4 left-0 right-0 z-40 px-4 sm:px-6 pointer-events-none">
      <div className="mx-auto max-w-6xl pointer-events-auto">
        <div className="spatial-glass-strong flex items-center justify-between gap-8 rounded-full px-5 sm:px-6 py-2.5">
          {/* Zone 1: Single text wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-400 focus-visible:outline-offset-4 rounded-sm"
          >
            AetherLabs
          </a>

          {/* Zone 2: 4 concise single-line links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 after:absolute after:left-0 after:right-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-indigo-400 after:transition-transform hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-indigo-400 focus-visible:outline-offset-4 rounded-sm"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary action (+ mobile menu toggle) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDemoClick}
              className="hidden sm:inline-flex items-center justify-center rounded-full bg-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-[0_0_24px_rgba(99,102,241,0.4)] hover:bg-indigo-400 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 cursor-pointer"
            >
              Book a Demo
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex md:hidden items-center justify-center h-9 w-9 rounded-full text-slate-200 hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-400 cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown drawer */}
        {menuOpen && (
          <nav
            aria-label="Mobile"
            className="spatial-glass-strong md:hidden mt-2 rounded-2xl p-4 flex flex-col gap-1"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="rounded-xl px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/8 hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleDemoClick}
              className="mt-2 w-full rounded-full bg-indigo-500 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-400 transition-colors cursor-pointer"
            >
              Book a Demo
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
