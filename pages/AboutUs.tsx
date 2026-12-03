import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Users, Award, Heart, Globe, Star } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { Seo } from '../components/Seo';
import { useLanguage } from '../contexts/LanguageContext';
import { TRANSLATIONS } from '../constants';

/**
 * AboutUs — the About page, in the emerald/ivory site design.
 *
 * The old version used the pre-redesign navy design (#050a12, slate
 * gradients, its own fixed nav duplicating the navbar and its own
 * footer) and showed a red debug box ("Error: Content Not Available…
 * Check browser console (F12)") when translations failed to load.
 * This version uses the shared PublicNavbar / PublicFooter and the same
 * design language as the Free Tools pages (obsidian hero band, gold
 * rules, Playfair headings, theme-safe classes), and the fallback is a
 * plain, calm message — never a debug box.
 *
 * Copy is the free-service wording (no courses, no teaching claims):
 * the academy is a free Islamic service for Muslims everywhere.
 */
const AboutUs: React.FC = () => {
  const { language } = useLanguage();
  const t = TRANSLATIONS[language] || TRANSLATIONS['en'];

  useEffect(() => {
    const direction = t?.dir || 'ltr';
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
  }, [language, t]);

  if (!t || !t.aboutUs) {
    return (
      <div className="font-sans">
        <Seo
          title="About Us"
          description="Mohammadi Academy is a free Islamic service for Muslims everywhere — free tools for everyday worship, the Quran to read online, and practical learning guides."
          path="/about"
        />
        <PublicNavbar />
        <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="tool-card p-10 text-center">
            <span className="tool-eyebrow">About Mohammadi Academy</span>
            <h1 className="font-display mt-4 text-3xl font-bold">About Us</h1>
            <div className="tool-gold-rule mt-5" />
            <p className="tool-muted mx-auto mt-5 max-w-xl text-sm leading-relaxed sm:text-base">
              This page is still loading. Please refresh the page, or return
              to the homepage and try again.
            </p>
            <Link to="/" className="btn-emerald mt-8">
              Back to Home
            </Link>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  const whyItems = [
    { icon: Award, title: t.aboutUs.qualifiedTeachers, text: t.aboutUs.qualifiedTeachersDesc },
    { icon: Globe, title: t.aboutUs.flexibleSchedule, text: t.aboutUs.flexibleScheduleDesc },
    { icon: Users, title: t.aboutUs.oneOnOne, text: t.aboutUs.oneOnOneDesc },
    { icon: Heart, title: t.aboutUs.islamicEnvironment, text: t.aboutUs.islamicEnvironmentDesc },
    { icon: BookOpen, title: t.aboutUs.affordableFees, text: t.aboutUs.affordableFeesDesc },
    { icon: Star, title: t.aboutUs.provenResults, text: t.aboutUs.provenResultsDesc },
  ];

  return (
    <div className="font-sans">
      <Seo
        title="About Us"
        description="Mohammadi Academy is a free Islamic service for Muslims everywhere — free tools for everyday worship, the Quran to read online, and practical learning guides. Free forever, no sign-up."
        path="/about"
      />
      <PublicNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          to="/"
          className="tool-emerald-text inline-flex items-center gap-2 text-sm font-bold"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>

        {/* Hero band */}
        <div className="tool-hero mt-6 px-6 py-10 text-center sm:px-10 sm:py-14">
          <span className="tool-eyebrow">About Mohammadi Academy</span>
          <h1 className="font-display mt-5 text-4xl font-bold leading-tight md:text-5xl">
            {t.aboutUs.title}
          </h1>
          <div className="tool-gold-rule mt-6" />
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            {t.aboutUs.subtitle}
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="tool-card p-8">
            <span className="tool-icon-tile tool-icon-tile-lg">
              <Star size={28} />
            </span>
            <h2 className="font-display mt-5 text-2xl font-bold">{t.aboutUs.ourMission}</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              {t.aboutUs.missionText}
            </p>
          </div>
          <div className="tool-card p-8">
            <span className="tool-icon-tile tool-icon-tile-lg">
              <Heart size={28} />
            </span>
            <h2 className="font-display mt-5 text-2xl font-bold">{t.aboutUs.ourVision}</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              {t.aboutUs.visionText}
            </p>
          </div>
        </div>

        {/* Core Values */}
        <section className="mt-16">
          <div className="text-center">
            <span className="tool-eyebrow">What We Stand For</span>
            <h2 className="font-display mt-4 text-2xl font-bold sm:text-3xl">Our Core Values</h2>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="tool-card p-6 text-center">
              <span className="tool-icon-tile mx-auto">
                <BookOpen size={22} />
              </span>
              <h3 className="mt-4 text-lg font-bold">Excellence</h3>
              <p className="tool-muted mt-2 text-sm leading-relaxed">
                Committed to accurate, well-checked Islamic content — verified
                Quran text, authentic hadith with sources, and tools that
                simply work.
              </p>
            </div>
            <div className="tool-card p-6 text-center">
              <span className="tool-icon-tile mx-auto">
                <Users size={22} />
              </span>
              <h3 className="mt-4 text-lg font-bold">Community</h3>
              <p className="tool-muted mt-2 text-sm leading-relaxed">
                A free service for Muslims everywhere — tools and learning
                that anyone can use, wherever they are.
              </p>
            </div>
            <div className="tool-card p-6 text-center">
              <span className="tool-icon-tile mx-auto">
                <Award size={22} />
              </span>
              <h3 className="mt-4 text-lg font-bold">Authenticity</h3>
              <p className="tool-muted mt-2 text-sm leading-relaxed">
                Everything here follows authentic Islamic sources — the Quran
                as revealed, hadith from trusted collections, and clear notes
                where a teacher&apos;s guidance is still needed.
              </p>
            </div>
          </div>
        </section>

        {/* Why Use Mohammadi Academy */}
        <section className="mt-16">
          <div className="text-center">
            <span className="tool-eyebrow">Why Use Mohammadi Academy</span>
            <h2 className="font-display mt-4 text-2xl font-bold sm:text-3xl">
              {t.aboutUs.whyChooseUs}
            </h2>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {whyItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="tool-card p-6">
                  <div className="flex items-start gap-4">
                    <span className="tool-icon-tile">
                      <Icon size={22} />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold">{item.title}</h3>
                      <p className="tool-muted mt-1 text-sm leading-relaxed">{item.text}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="mt-16">
          <div className="tool-card p-10 text-center sm:p-12">
            <span className="tool-eyebrow">Free Forever</span>
            <h2 className="font-display mt-4 text-2xl font-bold sm:text-3xl">
              Start With Something Free Today
            </h2>
            <p className="tool-muted mx-auto mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">
              Prayer times, the Quran reader, Tajweed guides and more —
              everything is free, with no sign-up.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/tools" className="btn-emerald">
                Explore Free Tools
              </Link>
              <Link to="/quran" className="btn-ghost">
                Read the Quran
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};

export default AboutUs;
