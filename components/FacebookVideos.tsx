import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, ExternalLink, Calendar, Facebook } from 'lucide-react';
import facebookData from '../data/facebookPosts.json';
import academyData from '../data/academyPosts.json';

export interface FacebookPost {
  id: string;
  page_name?: string;
  title: string;
  caption: string;
  created_at: string;
  media_type: string;
  url: string;
  embed_url: string;
  thumbnail_url?: string;
}

export const FACEBOOK_PAGE_URL = facebookData.page_url as string;
export const FACEBOOK_POSTS: FacebookPost[] = (facebookData.posts || []) as FacebookPost[];

/** Mohammadi Academy's own Facebook Page (profile 61596443247421). */
export const ACADEMY_PAGE_URL = academyData.page_url as string;
export const ACADEMY_POSTS: FacebookPost[] = (academyData.posts || []) as FacebookPost[];

/** Every synced post from both pages, newest first, de-duplicated by id. */
export const ALL_FACEBOOK_POSTS: FacebookPost[] = (() => {
  const seen = new Set<string>();
  return [...FACEBOOK_POSTS, ...ACADEMY_POSTS]
    .filter(p => (seen.has(p.id) ? false : (seen.add(p.id), true)))
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
})();

export function formatPostDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/**
 * One synced Facebook video/post. Plays inline via Facebook's video plugin
 * (no Facebook login needed to watch), with a link out to the original post.
 *
 * The posts are Reels — tall vertical 9:16 videos. The player box is
 * therefore 9:16 too: in a wide 16:9 box Facebook's plugin cropped the top
 * and bottom off, and the dark first frame made it look like a black box
 * with only audio. The player shows the video's thumbnail with a play
 * button first (click-to-play), so it never looks black, and the plugin
 * iframe only loads after the tap.
 */
export const FacebookVideoCard: React.FC<{ post: FacebookPost }> = ({ post }) => {
  const [playing, setPlaying] = useState(false);
  // autoplay=true so the video starts by itself on hover (desktop) or tap.
  // Browsers only allow autoplay muted; the viewer can unmute in the player.
  // Hover uses several event types (mouse + pointer + move) because a
  // single mouseenter can be missed when the pointer is already over the
  // player when the page loads.
  const embedSrc = post.embed_url + '&autoplay=true';
  const startPlaying = () => setPlaying(true);
  return (
  <article className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden flex flex-col">
    <div
      className="relative aspect-[9/16] bg-black"
      onMouseEnter={startPlaying}
      onMouseMove={startPlaying}
      onPointerEnter={startPlaying}
      onPointerMove={startPlaying}
    >
      {playing ? (
        <iframe
          src={embedSrc}
          title={post.title}
          className="absolute inset-0 w-full h-full"
          style={{ border: 'none', overflow: 'hidden' }}
          scrolling="no"
          frameBorder="0"
          allowFullScreen
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="absolute inset-0 w-full h-full group cursor-pointer"
          aria-label={`Play ${post.title}`}
        >
          {post.thumbnail_url ? (
            <img
              src={post.thumbnail_url}
              alt={post.title}
              className="absolute inset-0 w-full h-full object-contain"
              loading="lazy"
            />
          ) : (
            <span className="absolute inset-0 bg-slate-800" />
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors">
            <span className="w-16 h-16 rounded-full bg-[#1877F2] flex items-center justify-center shadow-lg">
              <Play size={28} className="text-white ml-1" />
            </span>
          </span>
        </button>
      )}
    </div>
    <div className="p-5 flex flex-col flex-1">
      <h3 className="text-white font-bold leading-snug line-clamp-2">
        <Link to={`/videos/${post.id}`} className="hover:text-primary-300 transition-colors">
          {post.title}
        </Link>
      </h3>
      <p className="text-slate-400 text-sm mt-2 line-clamp-2">{post.caption}</p>
      <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
          <Calendar size={13} />
          {formatPostDate(post.created_at)}
        </span>
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-300 hover:text-white transition-colors"
        >
          <Play size={13} />
          Watch on Facebook
          <ExternalLink size={12} />
        </a>
      </div>
    </div>
  </article>
  );
};

/** Grid of synced Facebook posts. `posts` picks the feed (defaults to Quran The Ultimate Truth); `limit` caps how many are shown. */
export const FacebookVideoGrid: React.FC<{ limit?: number; posts?: FacebookPost[] }> = ({ limit, posts }) => {
  const list = posts ?? FACEBOOK_POSTS;
  const shown = limit ? list.slice(0, limit) : list;
  if (shown.length === 0) {
    return (
      <p className="text-slate-400 text-center py-10">
        New videos from our Facebook page will appear here soon.
      </p>
    );
  }
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {shown.map(post => (
        <FacebookVideoCard key={post.id} post={post} />
      ))}
    </div>
  );
};

/** "Latest from Facebook" section for the homepage. Defaults to Quran The Ultimate Truth; pass props for the Mohammadi Academy feed. */
export const LatestFacebookSection: React.FC<{
  posts?: FacebookPost[];
  pageUrl?: string;
  pageName?: string;
  heading?: string;
  description?: string;
}> = ({
  posts = FACEBOOK_POSTS,
  pageUrl = FACEBOOK_PAGE_URL,
  pageName = 'Quran The Ultimate Truth',
  heading = 'Latest Videos & Reminders',
  description = 'The newest reminders from Quran The Ultimate Truth — the same videos we post on Facebook, right here on the academy website.',
}) => (
  <section className="py-20 relative">
    <div className="max-w-7xl mx-auto px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#1877F2]/10 border border-[#1877F2]/25 rounded-full mb-4">
            <Facebook size={14} className="text-[#1877F2]" />
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#60a5fa]">
              From our Facebook page
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white">{heading}</h2>
          <p className="text-slate-400 mt-3 max-w-2xl">
            {description}
          </p>
        </div>
        <Link
          to="/videos"
          className="inline-flex items-center gap-2 px-5 py-3 border border-white/15 text-white rounded-full text-xs font-black uppercase tracking-[0.2em] hover:bg-white/5 transition-colors"
        >
          View all videos
        </Link>
      </div>
      <FacebookVideoGrid limit={3} posts={posts} />
      <div className="text-center mt-8">
        <a
          href={pageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-bold text-primary-300 hover:text-white transition-colors"
        >
          <Facebook size={16} />
          Follow {pageName} on Facebook
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  </section>
);
