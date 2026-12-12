import React from 'react';
import { Facebook, Instagram, Youtube } from 'lucide-react';

/**
 * ChannelLinks — the one place the academy's channel URLs live.
 * Used by the footer, tool pages, article pages and the /links page,
 * so a handle change is a one-line edit everywhere.
 *
 * Handles verified 2026-12-12: YouTube @Qurantheultimatetruth,
 * Facebook Quranultimatetruth + MohammadiAcademy,
 * Instagram @quran.theultimatetruth (with a dot),
 * TikTok @qurantheultimatetruth.
 */

export const CHANNEL_URLS = {
  youtube: 'https://www.youtube.com/@Qurantheultimatetruth',
  latestVideo: 'https://www.youtube.com/shorts/CUnIlUGo1XI',
  facebookQtut: 'https://www.facebook.com/Quranultimatetruth',
  facebookAcademy: 'https://www.facebook.com/MohammadiAcademy',
  instagram: 'https://www.instagram.com/quran.theultimatetruth',
  tiktok: 'https://www.tiktok.com/@qurantheultimatetruth',
  freeTools: 'https://mohammadiacademy.org/tools',
} as const;

/** TikTok brand glyph (lucide has no TikTok icon). */
export const TikTokIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 18,
  className,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

export interface ChannelLink {
  id: string;
  label: string;
  url: string;
  icon: React.ReactNode;
}

export const CHANNEL_LINKS: ChannelLink[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    url: CHANNEL_URLS.youtube,
    icon: <Youtube size={18} />,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    url: CHANNEL_URLS.facebookQtut,
    icon: <Facebook size={18} />,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    url: CHANNEL_URLS.instagram,
    icon: <Instagram size={18} />,
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    url: CHANNEL_URLS.tiktok,
    icon: <TikTokIcon size={16} />,
  },
];

interface ChannelButtonsProps {
  /** 'dark' for obsidian backgrounds (footer), 'light' for ivory pages. */
  variant?: 'dark' | 'light';
  /** Show the "Follow Quran The Ultimate Truth" heading. */
  heading?: boolean;
  align?: 'left' | 'center';
  className?: string;
}

/**
 * "Follow Quran The Ultimate Truth" — a row of tappable channel pills.
 * Turns free-tool and article visitors into channel followers.
 */
export const ChannelButtons: React.FC<ChannelButtonsProps> = ({
  variant = 'light',
  heading = true,
  align = 'left',
  className = '',
}) => {
  const dark = variant === 'dark';
  const centered = align === 'center';
  return (
    <div className={`${centered ? 'text-center' : ''} ${className}`}>
      {heading && (
        <h3
          className={`text-xs font-extrabold uppercase tracking-[0.22em] ${
            dark ? 'text-accent-300' : 'text-accent-600'
          }`}
        >
          Follow Quran The Ultimate Truth
        </h3>
      )}
      <div
        className={`flex flex-wrap gap-2.5 ${heading ? 'mt-4' : ''} ${
          centered ? 'justify-center' : ''
        }`}
      >
        {CHANNEL_LINKS.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Quran The Ultimate Truth on ${link.label}`}
            className={
              dark
                ? 'inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/85 transition-colors hover:border-accent-400 hover:text-accent-300'
                : 'inline-flex items-center gap-2 rounded-full border border-primary-500/30 bg-white/60 px-4 py-2 text-sm font-semibold text-obsidian transition-colors hover:border-accent-500 hover:text-primary-600'
            }
          >
            {link.icon}
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
};

export default ChannelButtons;
