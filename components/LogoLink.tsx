import React from 'react';
import { Link } from 'react-router-dom';
// The Mohammadi Academy logo, as on its Facebook page
// (public/academy-logo.svg — the same emblem, full quality).
import { useLanguage } from '../contexts/LanguageContext';
import { TRANSLATIONS } from '../constants';

interface LogoLinkProps {
  showText?: boolean;
  compact?: boolean;
  className?: string;
  /** Render the wordmark in white for dark backgrounds (sidebars, dark heroes). */
  dark?: boolean;
}

const LogoLink: React.FC<LogoLinkProps> = ({ showText = true, compact = false, className = '', dark = false }) => {
  const { language } = useLanguage();
  const t = TRANSLATIONS[language];
  const sizeClass = compact ? 'h-7' : 'h-9';

  return (
    <Link to="/" className={`flex items-center gap-3 ${className}`} aria-label="Go to home">
      <div className="relative flex items-center justify-center bg-transparent flex-shrink-0 py-1">
        <img
          src="/academy-logo.svg"
          alt="Mohammadi Academy logo"
          className={`${sizeClass} w-auto object-contain bg-transparent`}
          style={{ filter: 'brightness(1.05) contrast(1.02) drop-shadow(0 8px 16px rgba(15, 23, 42, 0.24))' }}
        />
      </div>
      {showText && (
        <div className="flex flex-col min-w-0">
            <span className={`font-display text-base font-bold tracking-[0.08em] leading-none uppercase ${dark ? 'text-white' : 'text-obsidian'}`}>{t.shortName}</span>
          <span className="text-[10px] text-accent-400 font-bold tracking-[0.28em] uppercase mt-1">Online Academy</span>
        </div>
      )}
    </Link>
  );
};

export default LogoLink;

