import React from 'react';
import { Facebook, Youtube } from 'lucide-react';

/**
 * ChannelLinks — the one place the academy's channel URLs live.
 * Used by the footer, tool pages, article pages and the /links page,
 * so a handle change is a one-line edit everywhere.
 *
 * Mohammadi Academy only (2026-12-15): YouTube @MohammadiAcademyOrg,
 * Facebook MohammadiAcademy. No other channel links here.
 */

export const CHANNEL_URLS = {
  youtube: 'https://www.youtube.com/@MohammadiAcademyOrg',
  latestVideo: 'https://www.youtube.com/shorts/HcEuvOAt7Iw',
  facebookAcademy: 'https://www.facebook.com/MohammadiAcademy',
  freeTools: 'https://mohammadiacademy.org/tools',
} as const;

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
    url: CHANNEL_URLS.facebookAcademy,
    icon: <Facebook size={18} />,
  },
];

interface ChannelButtonsProps {
  /** 'dark' for obsidian backgrounds (footer), 'light' for ivory pages. */
  variant?: 'dark' | 'light';
  /** Show the "Follow Mohammadi Academy" heading. */
  heading?: boolean;
  align?: 'left' | 'center';
  className?: string;
}

/**
 * "Follow Mohammadi Academy" — a row of tappable channel pills.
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
          Follow Mohammadi Academy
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
            aria-label={`Mohammadi Academy on ${link.label}`}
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
