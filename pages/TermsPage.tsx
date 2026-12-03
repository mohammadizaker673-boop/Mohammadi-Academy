import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { Seo } from '../components/Seo';

/**
 * /terms — Terms of Use.
 *
 * Plain, accurate wording for a free service: the tools, the Quran
 * reader and the articles are free; religious content comes from
 * verified sources and is general learning, not a fatwa; the Knowledge
 * Store's paid resources are arranged directly, never by card payment
 * on this site.
 */
const TermsPage: React.FC = () => {
  return (
    <div className="font-sans">
      <Seo
        title="Terms of Use"
        description="The terms for using Mohammadi Academy — a free Islamic service for Muslims everywhere. Free tools, Quran reading and learning guides."
        path="/terms"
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
            Terms of Use
          </h1>
          <div className="tool-gold-rule mt-6" />
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            Last updated: 3 December 2026. By using this website you
            agree to these terms. Mohammadi Academy is a free Islamic
            service for Muslims everywhere.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl space-y-6">
          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">A free service</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              The free tools, the Quran reader and the articles on this
              site are free to use, with no sign-up and no payment. You
              may use them for your own learning and worship, and share
              links to them. Please do not present the site&apos;s content
              as your own work, and do not use the site in any way that
              harms others or breaks the law.
            </p>
          </section>

          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">Religious content</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              Quran text on this site comes from verified sources, and
              translations are shown with their source. Hadith are quoted
              with their collection and number where given. The articles
              and tools are general learning guides — they are not
              religious rulings (fatwas), and this website does not act as
              a scholar. For a personal religious question, please ask a
              qualified scholar you trust.
            </p>
          </section>

          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">Accuracy of tools</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              Prayer times depend on the city and calculation method you
              choose — check them against your local mosque. Hijri dates
              are calculated, and the start of Ramadan and the Eids depend
              on moon sighting. Zakat figures are estimates based on the
              values you enter and the nisab shown; if you are unsure,
              ask a scholar before paying Zakat.
            </p>
          </section>

          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">Knowledge Store</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              Some learning resources in the Knowledge Store are paid.
              Payment and delivery for those are arranged directly with
              us — this website does not take card payments and does not
              store payment details.
            </p>
          </section>

          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">Availability</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              The site is provided as it is, and we may change, add or
              remove content at any time — including adding courses when
              teaching begins. We do our best to keep the tools working,
              but we cannot promise the site will never be unavailable.
            </p>
          </section>

          <section className="tool-card p-8">
            <h2 className="font-display text-2xl font-bold">Changes to these terms</h2>
            <p className="tool-muted mt-3 text-sm leading-relaxed sm:text-base">
              If these terms change, the date at the top of this page
              changes with it. Continued use of the site after a change
              means you accept the updated terms. Questions about these
              terms can be sent through the Contact page or our Facebook
              page, Mohammadi Academy.
            </p>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};

export default TermsPage;
