import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, ExternalLink, Video } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { TRANSLATIONS } from '../constants';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { FacebookVideoGrid, FACEBOOK_PAGE_URL, FACEBOOK_POSTS, ACADEMY_PAGE_URL, ACADEMY_POSTS } from '../components/FacebookVideos';

const VideosPage: React.FC = () => {
  const { language } = useLanguage();
  let t = TRANSLATIONS[language];
  if (!t) {
    t = TRANSLATIONS['en'];
  }

  useEffect(() => {
    if (t && t.dir) {
      document.documentElement.dir = t.dir;
      document.documentElement.lang = language;
    }
  }, [language, t]);

  if (!t) {
    return (
      <div style={{ color: '#071A16', padding: '20px', textAlign: 'center' }}>
        <h2>Error: Translations not loaded</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3] font-sans text-[#071A16]">
      <PublicNavbar />

      <main className="max-w-7xl mx-auto px-6 py-14">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#1877F2]/10 border border-[#1877F2]/25 rounded-full mb-5">
            <Video size={14} className="text-[#1877F2]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1877F2]">
              Quran The Ultimate Truth
            </span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold">Videos &amp; Reminders</h1>
          <p className="text-[#071A16]/60 mt-4 max-w-2xl mx-auto">
            Short Islamic reminders and lessons from our Facebook pages — the same videos
            we publish there, collected here so you can watch them any time. New videos
            appear here automatically whenever we post them on Facebook. Tap any video to watch it.
          </p>
          <a
            href={FACEBOOK_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#1877F2] text-white rounded-full text-sm font-bold hover:bg-[#1667d8] transition-colors"
          >
            <Facebook size={16} />
            Follow us on Facebook
            <ExternalLink size={14} />
          </a>
        </div>

        {/* Reels carousel — Quran The Ultimate Truth */}
        <section aria-label="Videos from Quran The Ultimate Truth" className="bg-[#071A16] rounded-[2rem] p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6 px-1">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">Quran The Ultimate Truth</h2>
              <p className="text-sm text-white/55 mt-1">Swipe through the latest reels — tap one to watch.</p>
            </div>
            <span className="text-xs font-bold text-[#E5B85B] uppercase tracking-wider">{FACEBOOK_POSTS.length} videos</span>
          </div>
          <FacebookVideoGrid />
        </section>

        <p className="text-center text-[#071A16]/55 text-sm mt-8">
          Showing the {FACEBOOK_POSTS.length} most recent posts from our Facebook page.
          Want to learn the Quran live with a teacher?{' '}
          <Link to="/start" className="text-[#0E745E] font-bold hover:text-[#0A5948]">
            Start learning
          </Link>
          .
        </p>

        {/* Mohammadi Academy's own Facebook Page — synced the same way. */}
        <div className="text-center mt-20 mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#1877F2]/10 border border-[#1877F2]/25 rounded-full mb-5">
            <Facebook size={14} className="text-[#1877F2]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1877F2]">
              Mohammadi Academy
            </span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold">From Our Academy Page</h2>
          <p className="text-[#071A16]/60 mt-4 max-w-2xl mx-auto">
            Posts from the Mohammadi Academy Facebook page — the same reminders
            and videos, collected here. New posts appear here automatically
            whenever we publish them on Facebook.
          </p>
          <a
            href={ACADEMY_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#1877F2] text-white rounded-full text-sm font-bold hover:bg-[#1667d8] transition-colors"
          >
            <Facebook size={16} />
            Follow Mohammadi Academy on Facebook
            <ExternalLink size={14} />
          </a>
        </div>

        <section aria-label="Videos from Mohammadi Academy" className="bg-[#071A16] rounded-[2rem] p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6 px-1">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">Mohammadi Academy</h2>
              <p className="text-sm text-white/55 mt-1">Swipe through the latest reels — tap one to watch.</p>
            </div>
            <span className="text-xs font-bold text-[#E5B85B] uppercase tracking-wider">{ACADEMY_POSTS.length} videos</span>
          </div>
          <FacebookVideoGrid posts={ACADEMY_POSTS} />
        </section>

        <p className="text-center text-[#071A16]/55 text-sm mt-8">
          Showing the {ACADEMY_POSTS.length} most recent posts from the Mohammadi Academy page.
          Want to learn the Quran live with a teacher?{' '}
          <Link to="/start" className="text-[#0E745E] font-bold hover:text-[#0A5948]">
            Start learning
          </Link>
          .
        </p>
      </main>

      <PublicFooter />
    </div>
  );
};

export default VideosPage;
