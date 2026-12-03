import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { Seo } from '../components/Seo';

/**
 * /privacy — Privacy Policy.
 *
 * Plain, accurate wording for a free service: the tools store progress
 * in the visitor's own browser, analytics are anonymous usage counts,
 * and nothing is sold. No invented claims, no phone numbers (three
 * conflicting numbers are still awaiting a decision).
 */
const PrivacyPolicy: React.FC = () => {
  return (
    <div className="font-sans">
      <Seo
        title="Privacy Policy"
        description="How Mohammadi Academy handles your privacy — what the free tools store in your browser, what analytics we use, and how to contact us."
        path="/privacy"
      />
      <PublicNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          to="/"
          className="tool-emerald-text inline-flex items-center gap-2 text-sm font-bold"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="tool-hero mt-6 px-6 py-10 text-center sm:px-10 sm:py-14">
          <span className="tool-eyebrow">Mohammadi Academy</span>
          <h1 className="font-display mt-5 text-4xl font-bold leading-tight md:text-5xl">
            Privacy Policy
          </h1>
          <div className="tool-gold-rule mt-6" />
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            Last updated: 3 December 2026. Mohammadi Academy is a free
            Islamic service. This page explains, in plain words, what
            information this website handles and what it does not.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl space-y-6">
          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">What we collect</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              The free tools, the Quran reader and the articles need no
              account and no sign-up, and we do not ask for your name,
              email or any personal details to use them. If you choose to
              create an account or contact us, we keep only the details
              you give us (such as your name and email address), and use
              them only to run the service and answer you.
            </p>
          </section>

          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">Stored in your browser, not with us</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              Some tools remember your progress on your own device — for
              example your Tasbih counts and your Quran reading position.
              That information is saved in your browser&apos;s own storage
              (localStorage). It is never sent to us, and clearing your
              browser data removes it.
            </p>
          </section>

          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">Anonymous analytics</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              We use Google Analytics to count visits and see which pages
              and tools are used, so we know what to improve. These are
              anonymous usage statistics — they do not identify you. Your
              browser can block analytics cookies if you prefer.
            </p>
          </section>

          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">Services that help the tools work</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              A few tools ask other free services for data: prayer times
              come from the AlAdhan service (which needs the city you
              choose), and Quran text, translation and audio come from the
              AlQuran Cloud service. Those services receive only what the
              tool needs to answer — for example, a city name for prayer
              times. We do not share your personal details with them.
            </p>
          </section>

          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">Children</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              This website is for general use by families. We do not
              knowingly collect personal information from children, and
              parents or guardians should supervise children using the
              site. If you believe a child has shared personal details
              with us, contact us and we will delete them.
            </p>
          </section>

          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">Your choices</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              You can use the whole site without an account. You can clear
              your browser storage at any time to remove saved tool
              progress, and you can ask us to delete any account details
              you gave us. To ask anything about your privacy, reach us
              through the Contact page or our Facebook page, Mohammadi
              Academy.
            </p>
          </section>

          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">Changes to this policy</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              If this policy changes, the date at the top of this page
              changes with it. Continued use of the site after a change
              means you accept the updated policy.
            </p>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};

export default PrivacyPolicy;
