import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import LogoLink from './LogoLink';
import LanguageSelector from './LanguageSelector';
import ThemeToggle from './ThemeToggle';

/**
 * PublicNavbar — the shared top navigation for the public site.
 * "Modern Sacred Precision": ivory/white glass background, hairline
 * bottom border, obsidian text, emerald primary action.
 *
 * No courses anywhere (ruling 2026-12-03): the academy is not teaching
 * yet, so there is no Programs/Courses link, no Pricing and no trial
 * button — only the free services (Quran, Free Tools, articles) and
 * the Knowledge Store. Course routes still exist, just unlinked.
 */
const PublicNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => {
    setMobileOpen(false);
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
            <Link to="/quran" className={linkClass}>
              Quran
            </Link>
            <Link to="/tools" className={linkClass}>
              Free Tools
            </Link>
            <Link to="/articles" className={linkClass}>
              Articles
            </Link>
            <Link to="/videos" className={linkClass}>
              Reminders
            </Link>
            <Link to="/store" className={linkClass}>
              Knowledge Store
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
              to="/articles"
              onClick={closeMobile}
              className="block rounded-xl px-3 py-3 text-sm font-bold text-obsidian hover:bg-white"
            >
              Articles
            </Link>
            <Link
              to="/videos"
              onClick={closeMobile}
              className="block rounded-xl px-3 py-3 text-sm font-bold text-obsidian hover:bg-white"
            >
              Reminders
            </Link>
            <Link
              to="/store"
              onClick={closeMobile}
              className="block rounded-xl px-3 py-3 text-sm font-bold text-obsidian hover:bg-white"
            >
              Knowledge Store
            </Link>
            <div className="flex gap-3 pt-3">
              <Link
                to="/login"
                onClick={closeMobile}
                className="flex-1 rounded-full border border-[#E5E7EB] bg-white px-5 py-3 text-center text-xs font-extrabold uppercase tracking-[0.14em] text-obsidian"
              >
                Login
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};

export default PublicNavbar;
