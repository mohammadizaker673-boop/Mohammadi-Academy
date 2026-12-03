import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Menu, X, BookOpen, Sparkles } from 'lucide-react';
import LogoLink from './LogoLink';
import LanguageSelector from './LanguageSelector';
import ThemeToggle from './ThemeToggle';

/**
 * PublicNavbar — the shared top navigation for the public site.
 * "Modern Sacred Precision": ivory/white glass background, hairline
 * bottom border, obsidian text, emerald primary action.
 */
const PublicNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [programsOpen, setProgramsOpen] = useState(false);

  const closeMobile = () => {
    setMobileOpen(false);
    setProgramsOpen(false);
  };

  const linkClass =
    'text-sm font-semibold text-obsidian/80 hover:text-primary-600 transition-colors';

  return (
    <header className="sticky top-0 z-50 bg-[#FAF8F3]/90 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4 sm:h-[72px]">
          <LogoLink />

          {/* Desktop center links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
            <div
              className="relative"
              onMouseEnter={() => setProgramsOpen(true)}
              onMouseLeave={() => setProgramsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setProgramsOpen((prev) => !prev)}
                className={`${linkClass} flex items-center gap-1`}
                aria-expanded={programsOpen}
                aria-haspopup="true"
              >
                Programs
                <ChevronDown
                  size={15}
                  className={`transition-transform ${programsOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {programsOpen && (
                <div className="absolute left-1/2 top-full -translate-x-1/2 pt-3">
                  <div className="w-72 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xl">
                    <Link
                      to="/courses#pillar-quran"
                      onClick={() => setProgramsOpen(false)}
                      className="flex items-start gap-3 px-5 py-4 hover:bg-ivory transition-colors"
                    >
                      <BookOpen size={18} className="mt-0.5 shrink-0 text-primary-500" />
                      <span>
                        <span className="block text-sm font-bold text-obsidian">
                          Quran &amp; Sacred Sciences
                        </span>
                        <span className="block text-xs text-obsidian/60">
                          Noorani Qaida, Tajweed, Hifz, Tafsir &amp; Arabic
                        </span>
                      </span>
                    </Link>
                    <Link
                      to="/courses#pillar-skills"
                      onClick={() => setProgramsOpen(false)}
                      className="flex items-start gap-3 border-t border-[#E5E7EB] px-5 py-4 hover:bg-ivory transition-colors"
                    >
                      <Sparkles size={18} className="mt-0.5 shrink-0 text-accent-500" />
                      <span>
                        <span className="block text-sm font-bold text-obsidian">
                          Kids &amp; Modern Skills
                        </span>
                        <span className="block text-xs text-obsidian/60">
                          Future-ready skills for the next generation
                        </span>
                      </span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
            <Link to="/#how-it-works" className={linkClass}>
              How It Works
            </Link>
            <Link to="/store" className={linkClass}>
              Knowledge Store
            </Link>
            <Link to="/videos" className={linkClass}>
              Reminders
            </Link>
            <Link to="/quran" className={linkClass}>
              Quran
            </Link>
            <Link to="/tools" className={linkClass}>
              Free Tools
            </Link>
            <Link to="/start" className={linkClass}>
              Pricing
            </Link>
          </nav>

          {/* Desktop right actions */}
          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle />
            <LanguageSelector />
            <Link
              to="/login"
              className="rounded-full border border-[#E5E7EB] bg-transparent px-5 py-2 text-xs font-extrabold uppercase tracking-[0.14em] text-obsidian transition-colors hover:border-accent-500 hover:text-primary-600"
            >
              Login
            </Link>
            <Link to="/start" className="btn-emerald !px-5 !py-2.5 !text-[11px]">
              Book Free Trial
            </Link>
          </div>

          {/* Mobile hamburger */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <LanguageSelector />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-obsidian"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {mobileOpen && (
        <nav
          className="border-t border-[#E5E7EB] bg-[#FAF8F3] lg:hidden"
          aria-label="Mobile"
        >
          <div className="space-y-1 px-4 py-4 sm:px-6">
            <button
              type="button"
              onClick={() => setProgramsOpen((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-bold text-obsidian hover:bg-white"
              aria-expanded={programsOpen}
            >
              Programs
              <ChevronDown
                size={16}
                className={`transition-transform ${programsOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {programsOpen && (
              <div className="ml-3 space-y-1 border-l-2 border-accent-500/40 pl-4">
                <Link
                  to="/courses#pillar-quran"
                  onClick={closeMobile}
                  className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-obsidian/80 hover:bg-white"
                >
                  Quran &amp; Sacred Sciences
                </Link>
                <Link
                  to="/courses#pillar-skills"
                  onClick={closeMobile}
                  className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-obsidian/80 hover:bg-white"
                >
                  Kids &amp; Modern Skills
                </Link>
              </div>
            )}
            <Link
              to="/#how-it-works"
              onClick={closeMobile}
              className="block rounded-xl px-3 py-3 text-sm font-bold text-obsidian hover:bg-white"
            >
              How It Works
            </Link>
            <Link
              to="/store"
              onClick={closeMobile}
              className="block rounded-xl px-3 py-3 text-sm font-bold text-obsidian hover:bg-white"
            >
              Knowledge Store
            </Link>
            <Link
              to="/videos"
              onClick={closeMobile}
              className="block rounded-xl px-3 py-3 text-sm font-bold text-obsidian hover:bg-white"
            >
              Reminders
            </Link>
            <Link
              to="/quran"
              onClick={closeMobile}
              className="block rounded-xl px-3 py-3 text-sm font-bold text-obsidian hover:bg-white"
            >
              Quran
            </Link>
            <Link
              to="/tools"
              onClick={closeMobile}
              className="block rounded-xl px-3 py-3 text-sm font-bold text-obsidian hover:bg-white"
            >
              Free Tools
            </Link>
            <Link
              to="/start"
              onClick={closeMobile}
              className="block rounded-xl px-3 py-3 text-sm font-bold text-obsidian hover:bg-white"
            >
              Pricing
            </Link>
            <div className="flex gap-3 pt-3">
              <Link
                to="/login"
                onClick={closeMobile}
                className="flex-1 rounded-full border border-[#E5E7EB] bg-white px-5 py-3 text-center text-xs font-extrabold uppercase tracking-[0.14em] text-obsidian"
              >
                Login
              </Link>
              <Link to="/start" onClick={closeMobile} className="btn-emerald flex-1 !px-5 !py-3 !text-[11px]">
                Book Free Trial
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};

export default PublicNavbar;
