import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, HandCoins, Info, ShieldCheck } from 'lucide-react';
import ToolLayout from './ToolLayout';

/**
 * /tools/zakat-calculator — Zakat at 2.5% on cash, gold, silver and
 * business assets above the nisab.
 *
 * Nisab: 87.48 g of gold OR 612.36 g of silver. Prices are NOT live —
 * the defaults below were checked on 3 December 2026 (gold ~$117.50/g,
 * silver ~$1.47/g) and are editable, with a clear date stamp and a
 * "check current prices" note. Nothing here is presented as a live price.
 */

const PRICE_DATE = '3 December 2026';
const DEFAULT_GOLD_PER_GRAM = 117.5;
const DEFAULT_SILVER_PER_GRAM = 1.47;
const GOLD_NISAB_GRAMS = 87.48;
const SILVER_NISAB_GRAMS = 612.36;

function num(v: string): number {
  const n = parseFloat(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function usd(n: number): string {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
}

const ZakatCalculatorPage: React.FC = () => {
  const [cash, setCash] = useState('');
  const [goldGrams, setGoldGrams] = useState('');
  const [silverGrams, setSilverGrams] = useState('');
  const [business, setBusiness] = useState('');
  const [owedToYou, setOwedToYou] = useState('');
  const [debts, setDebts] = useState('');
  const [goldPrice, setGoldPrice] = useState(String(DEFAULT_GOLD_PER_GRAM));
  const [silverPrice, setSilverPrice] = useState(String(DEFAULT_SILVER_PER_GRAM));
  const [nisabBasis, setNisabBasis] = useState<'silver' | 'gold'>('silver');

  const calc = useMemo(() => {
    const gp = num(goldPrice) || DEFAULT_GOLD_PER_GRAM;
    const sp = num(silverPrice) || DEFAULT_SILVER_PER_GRAM;
    const goldValue = num(goldGrams) * gp;
    const silverValue = num(silverGrams) * sp;
    const total =
      num(cash) + goldValue + silverValue + num(business) + num(owedToYou) - num(debts);
    const goldNisab = GOLD_NISAB_GRAMS * gp;
    const silverNisab = SILVER_NISAB_GRAMS * sp;
    const nisab = nisabBasis === 'silver' ? silverNisab : goldNisab;
    const due = total >= nisab && total > 0;
    return {
      goldValue,
      silverValue,
      total,
      goldNisab,
      silverNisab,
      nisab,
      due,
      zakat: due ? total * 0.025 : 0,
    };
  }, [cash, goldGrams, silverGrams, business, owedToYou, debts, goldPrice, silverPrice, nisabBasis]);

  const field =
    'tool-input';
  const label =
    'tool-label';

  // Accordion sections — all open by default, so nothing is hidden.
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    cash: true,
    metals: true,
    business: true,
    debts: true,
  });
  const toggleSection = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const AccordionSection = ({
    id,
    title,
    children,
  }: {
    id: string;
    title: string;
    children: React.ReactNode;
  }) => (
    <div className="rounded-2xl border border-[var(--border-muted)]">
      <button
        type="button"
        onClick={() => toggleSection(id)}
        aria-expanded={openSections[id]}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <span className="text-sm font-bold">{title}</span>
        {openSections[id] ? (
          <ChevronUp size={18} className="tool-emerald-text" />
        ) : (
          <ChevronDown size={18} className="tool-emerald-text" />
        )}
      </button>
      {openSections[id] && (
        <div className="grid gap-4 px-5 pb-5 sm:grid-cols-2">{children}</div>
      )}
    </div>
  );

  return (
    <ToolLayout
      title="Zakat Calculator"
      description="Work out your Zakat at 2.5% on cash, gold, silver and business assets above the nisab. Free, no sign-up — with clearly dated metal prices you can adjust."
      path="/tools/zakat-calculator"
      eyebrow="Free Tool — Zakat Calculator"
      intro="Zakat is 2.5% of your zakatable wealth — cash, gold, silver and business assets — held for a full lunar year above the nisab. Enter your amounts and the calculator does the rest."
      currentSlug="zakat-calculator"
    >
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-5">
        {/* Inputs */}
        <div className="tool-panel p-7 lg:col-span-3">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <HandCoins size={19} className="tool-emerald-text" />
            Your wealth (USD)
          </h2>
          <div className="mt-5 space-y-3">
            <AccordionSection id="cash" title="Cash & bank">
              <label className="block">
                <span className={label}>Cash &amp; bank balance</span>
                <input type="number" min={0} value={cash} onChange={(e) => setCash(e.target.value)} placeholder="0" className={field} />
              </label>
            </AccordionSection>
            <AccordionSection id="metals" title="Gold & silver">
              <label className="block">
                <span className={label}>Gold you own (grams)</span>
                <input type="number" min={0} value={goldGrams} onChange={(e) => setGoldGrams(e.target.value)} placeholder="0" className={field} />
              </label>
              <label className="block">
                <span className={label}>Silver you own (grams)</span>
                <input type="number" min={0} value={silverGrams} onChange={(e) => setSilverGrams(e.target.value)} placeholder="0" className={field} />
              </label>
            </AccordionSection>
            <AccordionSection id="business" title="Business & money owed to you">
              <label className="block">
                <span className={label}>Business stock &amp; assets</span>
                <input type="number" min={0} value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="0" className={field} />
              </label>
              <label className="block">
                <span className={label}>Money owed to you</span>
                <input type="number" min={0} value={owedToYou} onChange={(e) => setOwedToYou(e.target.value)} placeholder="0" className={field} />
              </label>
            </AccordionSection>
            <AccordionSection id="debts" title="Debts you owe">
              <label className="block">
                <span className={label}>Debts you owe (deducted)</span>
                <input type="number" min={0} value={debts} onChange={(e) => setDebts(e.target.value)} placeholder="0" className={field} />
              </label>
            </AccordionSection>
          </div>

          {/* Prices */}
          <div className="tool-panel-soft mt-6 p-5">
            <p className="tool-label">
              Metal prices — check before you pay
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={label}>Gold price per gram (USD)</span>
                <input type="number" min={0} step="0.01" value={goldPrice} onChange={(e) => setGoldPrice(e.target.value)} className={field} />
              </label>
              <label className="block">
                <span className={label}>Silver price per gram (USD)</span>
                <input type="number" min={0} step="0.01" value={silverPrice} onChange={(e) => setSilverPrice(e.target.value)} className={field} />
              </label>
            </div>
            <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed tool-muted">
              <Info size={14} className="mt-0.5 shrink-0" />
              Default prices checked on {PRICE_DATE} (gold ~${DEFAULT_GOLD_PER_GRAM}/g,
              silver ~${DEFAULT_SILVER_PER_GRAM}/g). These are NOT live prices — gold
              and silver move daily. Check today’s price and update the boxes
              above before paying Zakat.
            </p>
          </div>

          {/* Nisab basis */}
          <div className="mt-6">
            <p className="tool-label">
              Nisab threshold
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setNisabBasis('silver')}
                className={`tool-chip ${nisabBasis === 'silver' ? 'active' : ''}`}
              >
                Silver nisab — {usd(calc.silverNisab)} (612.36 g)
              </button>
              <button
                type="button"
                onClick={() => setNisabBasis('gold')}
                className={`tool-chip ${nisabBasis === 'gold' ? 'active' : ''}`}
              >
                Gold nisab — {usd(calc.goldNisab)} (87.48 g)
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed tool-soft">
              Scholars differ on which nisab to use. The silver nisab is lower,
              so more people qualify — and more poor people benefit. It is
              selected by default; choose gold if your scholar advises it.
            </p>
          </div>
        </div>

        {/* Result */}
        <div className="lg:col-span-2">
          <div className="tool-hero-dark p-7 lg:sticky lg:top-24">
            <p className="tool-eyebrow">
              Your Zakat
            </p>
            <div className="tool-gold-rule mt-4 !ml-0" />
            {calc.total <= 0 ? (
              <p className="mt-5 text-sm leading-relaxed text-white/70">
                Enter your cash, gold, silver or business assets to see your
                Zakat. Nothing is stored — the calculation happens in your
                browser.
              </p>
            ) : (
              <>
                <p className="font-display tool-num mt-5 text-4xl font-bold">
                  {calc.due ? usd(calc.zakat) : '$0.00'}
                </p>
                <p className="mt-2 text-sm text-white/70">
                  {calc.due
                    ? `2.5% of your zakatable wealth (${usd(calc.total)})`
                    : `No Zakat is due — your wealth (${usd(calc.total)}) is below the nisab of ${usd(calc.nisab)}.`}
                </p>
                <dl className="mt-6 space-y-2 border-t border-white/10 pt-5 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/60">Total zakatable wealth</dt>
                    <dd className="font-bold">{usd(calc.total)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/60">Gold value</dt>
                    <dd className="font-bold">{usd(calc.goldValue)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/60">Silver value</dt>
                    <dd className="font-bold">{usd(calc.silverValue)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/60">Nisab ({nisabBasis})</dt>
                    <dd className="font-bold">{usd(calc.nisab)}</dd>
                  </div>
                </dl>
              </>
            )}
            <p className="mt-6 border-t border-white/10 pt-4 text-xs leading-relaxed text-white/50">
              This is a guide, not a fatwa. Zakat is due on wealth held for a
              full lunar (Hijri) year. If you are unsure — about debts,
              business stock, or which nisab to use — ask a qualified scholar.
            </p>
          </div>
          <p className="tool-soft mt-4 flex items-center justify-center gap-2 text-center text-xs font-bold">
            <ShieldCheck size={14} className="tool-emerald-text" />
            Calculated on your device — nothing is saved or sent
          </p>
        </div>
      </div>
    </ToolLayout>
  );
};

export default ZakatCalculatorPage;
