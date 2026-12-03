import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import LogoLink from './LogoLink';
import { FooterSocialLinks } from './FooterSocialLinks';

/**
 * PublicFooter — the shared footer for the public site.
 * Obsidian background, white/gold text.
 *
 * No courses anywhere (ruling 2026-12-03): the academy is not teaching
 * yet. The old Programs column (all links to /courses) is replaced by
 * a Free Tools column; Pricing and Book Free Trial are removed.
 */
const PublicFooter: React.FC = () => {
  const headingClass =
    'text-xs font-extrabold uppercase tracking-[0.22em] text-accent-300';
  const linkClass =
    'block text-sm text-white/70 transition-colors hover:text-accent-300';

  return (
    <footer className="dark-section bg-obsidian text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            {/* LogoLink's wordmark is obsidian-on-ivory, so on the dark
                footer we show only the emblem and render the wordmark
                ourselves in white. */}
            <div className="flex items-center gap-3">
              <LogoLink showText={false} />
              <div className="flex flex-col min-w-0">
                <span className="font-display text-base font-bold tracking-[0.08em] leading-none uppercase text-white">
                  Mohammadi Academy
                </span>
                <span className="text-[10px] text-accent-400 font-bold tracking-[0.28em] uppercase mt-1">
                  Online Academy
                </span>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
              Free Islamic tools, Quran reading, and practical learning
              guides — for Muslims everywhere. Free forever, no sign-up.
            </p>
            <p className="mt-4 font-display text-sm font-semibold tracking-[0.18em] text-accent-300">
              Learn · Reflect · Grow
            </p>
            <div className="mt-6">
              <FooterSocialLinks />
            </div>
            <a
              href="https://wa.me/923195807382"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/85 transition-colors hover:border-accent-400 hover:text-accent-300"
            >
              <MessageCircle size={16} />
              WhatsApp: +92 319 5807382
            </a>
          </div>

          {/* Free Tools */}
          <div>
            <h3 className={headingClass}>Free Tools</h3>
            <div className="mt-4 space-y-2.5">
              <Link to="/tools/prayer-times" className={linkClass}>
                Prayer Times
              </Link>
              <Link to="/tools/qibla" className={linkClass}>
                Qibla Direction
              </Link>
              <Link to="/tools/zakat-calculator" className={linkClass}>
                Zakat Calculator
              </Link>
              <Link to="/tools/tasbih-counter" className={linkClass}>
                Tasbih Counter
              </Link>
              <Link to="/tools/daily-hadith" className={linkClass}>
                Daily Hadith
              </Link>
            </div>
          </div>

          {/* Academy */}
          <div>
            <h3 className={headingClass}>Academy</h3>
            <div className="mt-4 space-y-2.5">
              <Link to="/about" className={linkClass}>
                About
              </Link>
              <Link to="/quran" className={linkClass}>
                Read the Quran
              </Link>
              <Link to="/articles" className={linkClass}>
                Articles
              </Link>
              <Link to="/tools" className={linkClass}>
                Free Tools
              </Link>
              <Link to="/store" className={linkClass}>
                Knowledge Store
              </Link>
              <Link to="/contact" className={linkClass}>
                Contact
              </Link>
            </div>
          </div>

          {/* Support */}
          <div>
            <h3 className={headingClass}>Support</h3>
            <div className="mt-4 space-y-2.5">
              <Link to="/faq" className={linkClass}>
                FAQ
              </Link>
              <Link to="/privacy" className={linkClass}>
                Privacy Policy
              </Link>
              <Link to="/terms" className={linkClass}>
                Terms of Use
              </Link>
              <Link to="/login" className={linkClass}>
                Login
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-white/60 sm:flex-row sm:px-6 lg:px-8">
          <span>© 2026 Mohammadi Academy. All rights reserved.</span>
          <span className="font-display tracking-[0.18em] text-accent-300">
            Learn · Reflect · Grow
          </span>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;
