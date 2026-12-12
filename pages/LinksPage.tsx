import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Facebook,
  Instagram,
  Play,
  Wrench,
  Youtube,
} from 'lucide-react';
import { Seo } from '../components/Seo';
import { CHANNEL_URLS, TikTokIcon } from '../components/ChannelLinks';

/**
 * LinksPage — /links, the one link for every bio and video description.
 * Mobile-first link-in-bio: latest video first, then every channel,
 * then the free tools. Emerald/ivory identity, no navbar — people land
 * here from Instagram/TikTok/YouTube and tap straight through.
 */

interface LinkButton {
  id: string;
  label: string;
  sub?: string;
  url: string;
  icon: React.ReactNode;
  featured?: boolean;
}

const BUTTONS: LinkButton[] = [
  {
    id: 'latest-video',
    label: 'Latest video',
    sub: 'Only ONE Woman in the Entire Quran Is Called by Her Name',
    url: CHANNEL_URLS.latestVideo,
    icon: <Play size={20} />,
    featured: true,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    sub: 'Quran The Ultimate Truth',
    url: CHANNEL_URLS.youtube,
    icon: <Youtube size={20} />,
  },
  {
    id: 'facebook-qtut',
    label: 'Facebook',
    sub: 'Quran The Ultimate Truth',
    url: CHANNEL_URLS.facebookQtut,
    icon: <Facebook size={20} />,
  },
  {
    id: 'facebook-academy',
    label: 'Facebook',
    sub: 'Mohammadi Academy',
    url: CHANNEL_URLS.facebookAcademy,
    icon: <Facebook size={20} />,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    sub: '@quran.theultimatetruth',
    url: CHANNEL_URLS.instagram,
    icon: <Instagram size={20} />,
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    sub: '@qurantheultimatetruth',
    url: CHANNEL_URLS.tiktok,
    icon: <TikTokIcon size={18} />,
  },
  {
    id: 'free-tools',
    label: 'Free Islamic Tools',
    sub: 'Prayer times, Qibla, Zakat, duas & more — no sign-up',
    url: CHANNEL_URLS.freeTools,
    icon: <Wrench size={20} />,
  },
];

const LinksPage: React.FC = () => (
  <div className="min-h-screen bg-ivory font-sans text-obsidian">
    <Seo
      title="Follow Quran The Ultimate Truth — All Our Links"
      description="Watch the latest video and follow Quran The Ultimate Truth and Mohammadi Academy on YouTube, Facebook, Instagram and TikTok. Free Islamic tools, Quran reading and reminders."
      path="/links"
    />

    {/* Obsidian header band */}
    <header className="dark-section bg-obsidian px-4 pb-10 pt-12 text-center text-white">
      <img
        src="/academy-logo.svg"
        alt="Mohammadi Academy logo"
        className="mx-auto h-20 w-auto object-contain"
      />
      <h1 className="font-display mt-5 text-2xl font-bold uppercase tracking-[0.08em] sm:text-3xl">
        Mohammadi Academy
      </h1>
      <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.28em] text-accent-400">
        Quran The Ultimate Truth
      </p>
      <div className="mx-auto mt-5 h-px w-24 bg-accent-500/70" />
      <p className="mx-auto mt-5 max-w-sm text-sm leading-relaxed text-white/70">
        Authentic Islamic knowledge — Quranic teachings, beneficial
        reminders and Islamic history. Free for everyone.
      </p>
    </header>

    {/* Link buttons */}
    <main className="mx-auto w-full max-w-md px-4 py-8">
      <nav aria-label="Mohammadi Academy channels" className="flex flex-col gap-3">
        {BUTTONS.map((button) => (
          <a
            key={button.id}
            href={button.url}
            target="_blank"
            rel="noopener noreferrer"
            className={
              button.featured
                ? 'group flex items-center gap-4 rounded-2xl bg-primary-500 px-5 py-4 text-white shadow-md transition-colors hover:bg-primary-600'
                : 'group flex items-center gap-4 rounded-2xl border border-primary-500/25 bg-white px-5 py-4 shadow-sm transition-colors hover:border-accent-500'
            }
          >
            <span
              className={
                button.featured
                  ? 'flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-white/15 text-accent-300'
                  : 'flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600'
              }
            >
              {button.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold leading-snug">
                {button.label}
              </span>
              {button.sub && (
                <span
                  className={`mt-0.5 block text-sm leading-snug ${
                    button.featured ? 'text-white/80' : 'text-obsidian/60'
                  }`}
                >
                  {button.sub}
                </span>
              )}
            </span>
            <ArrowRight
              size={18}
              className={`flex-shrink-0 transition-transform group-hover:translate-x-1 ${
                button.featured ? 'text-accent-300' : 'text-accent-600'
              }`}
            />
          </a>
        ))}
      </nav>

      <p className="mt-10 text-center">
        <Link
          to="/"
          className="text-sm font-semibold text-primary-600 underline-offset-4 hover:underline"
        >
          mohammadiacademy.org
        </Link>
      </p>
      <p className="font-display mt-3 text-center text-xs font-semibold tracking-[0.18em] text-accent-600">
        Learn · Reflect · Grow
      </p>
    </main>
  </div>
);

export default LinksPage;
