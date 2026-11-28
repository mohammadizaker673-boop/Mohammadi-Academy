import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, ExternalLink, Calendar, Facebook, X, ArrowRight } from 'lucide-react';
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

/** Modal with a playable Facebook embed + a conversion CTA. */
const VideoModal: React.FC<{ post: FacebookPost; onClose: () => void }> = ({ post, onClose }) => {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#071A16]/90 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
        >
          <X size={18} />
        </button>
        <div className="relative aspect-[9/16] max-h-[62vh] w-full mx-auto bg-black">
          <iframe
            src={post.embed_url + '&autoplay=true'}
            title={post.title}
            className="absolute inset-0 w-full h-full"
            style={{ border: 'none', overflow: 'hidden' }}
            scrolling="no"
            frameBorder="0"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          />
        </div>
        <div className="p-5">
          <h3 className="font-display text-lg font-bold leading-snug text-[#071A16] line-clamp-2">{post.title}</h3>
          <p className="text-sm text-[#071A16]/60 mt-2 line-clamp-2">{post.caption}</p>
          <p className="text-xs text-[#071A16]/45 mt-2 inline-flex items-center gap-1.5">
            <Calendar size={13} />
            {formatPostDate(post.created_at)}
            {post.page_name ? ` · ${post.page_name}` : ''}
          </p>
          <Link
            to="/start"
            onClick={onClose}
            className="mt-4 flex items-center justify-center gap-2 w-full px-5 py-3.5 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-full text-sm font-bold transition-colors"
          >
            Learn This Topic Live <ArrowRight size={16} />
          </Link>
          <div className="mt-3 flex items-center justify-center gap-5 text-xs font-bold">
            <Link to={`/videos/${post.id}`} onClick={onClose} className="text-[#0E745E] hover:text-[#0A5948] transition-colors">
              View details
            </Link>
            <a
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#071A16]/60 hover:text-[#071A16] transition-colors"
            >
              <Play size={12} />
              Watch on Facebook
              <ExternalLink size={11} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * One synced Facebook video/post — a tall 9:16 Reels card.
 * Clicking the card opens a modal with the playable Facebook embed
 * and a "Learn This Topic Live" conversion button.
 */
export const FacebookVideoCard: React.FC<{ post: FacebookPost }> = ({ post }) => {
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <>
      <article className="snap-start shrink-0 w-[230px] sm:w-[250px] rounded-3xl border border-white/10 bg-white/[0.06] overflow-hidden flex flex-col transition-all hover:border-[#C89B3C]/60 hover:-translate-y-1">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="relative aspect-[9/16] bg-black group cursor-pointer text-left"
          aria-label={`Play ${post.title}`}
        >
          {post.thumbnail_url ? (
            <img
              src={post.thumbnail_url}
              alt={post.title}
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <span className="absolute inset-0 bg-[#0D2620]" />
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors">
            <span className="w-14 h-14 rounded-full bg-[#1877F2] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Play size={26} className="text-white ml-1" />
            </span>
          </span>
          {post.page_name && (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-white">
              {post.page_name}
            </span>
          )}
        </button>
        <div className="p-4 flex flex-col flex-1">
          <h3 className="text-white font-bold leading-snug line-clamp-2 text-sm">
            <button type="button" onClick={() => setModalOpen(true)} className="text-left hover:text-[#E5B85B] transition-colors">
              {post.title}
            </button>
          </h3>
          <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-white/50">
              <Calendar size={13} />
              {formatPostDate(post.created_at)}
            </span>
            <Link
              to={`/videos/${post.id}`}
              onClick={(e) => e.stopPropagation()}
              className="text-xs font-bold text-[#E5B85B] hover:text-white transition-colors whitespace-nowrap"
            >
              Details →
            </Link>
          </div>
        </div>
      </article>
      {modalOpen && <VideoModal post={post} onClose={() => setModalOpen(false)} />}
    </>
  );
};

/**
 * Horizontal scroll-snap Reels carousel of synced Facebook posts.
 * `posts` picks the feed (defaults to Quran The Ultimate Truth); `limit` caps how many are shown.
 */
export const FacebookVideoGrid: React.FC<{ limit?: number; posts?: FacebookPost[] }> = ({ limit, posts }) => {
  const list = posts ?? FACEBOOK_POSTS;
  const shown = limit ? list.slice(0, limit) : list;
  if (shown.length === 0) {
    return (
      <p className="text-white/60 text-center py-10">
        New videos from our Facebook page will appear here soon.
      </p>
    );
  }
  return (
    <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-1 px-1 [scrollbar-width:thin] [scrollbar-color:rgba(200,155,60,0.5)_transparent]">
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
  <section className="py-20">
    <div className="max-w-7xl mx-auto px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#1877F2]/10 border border-[#1877F2]/25 rounded-full mb-4">
            <Facebook size={14} className="text-[#1877F2]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1877F2]">
              From our Facebook page
            </span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[#071A16]">{heading}</h2>
          <p className="text-[#071A16]/60 mt-3 max-w-2xl">
            {description}
          </p>
        </div>
        <Link
          to="/videos"
          className="inline-flex items-center gap-2 px-5 py-3 border border-[#071A16]/15 text-[#071A16] rounded-full text-xs font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors"
        >
          View all videos
        </Link>
      </div>
      <div className="bg-[#071A16] rounded-[2rem] p-5 sm:p-7">
        <FacebookVideoGrid limit={6} posts={posts} />
        <div className="text-center mt-4">
          <a
            href={pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#E5B85B] hover:text-white transition-colors"
          >
            <Facebook size={16} />
            Follow {pageName} on Facebook
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </div>
  </section>
);
