import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { StoreCategory, StoreProduct, StoreCategoryId } from '../../types/store.types';
import { STORE_CATEGORIES, STORE_PRODUCTS, STORE_TESTIMONIALS } from '../../data/knowledgeStore';
import PublicNavbar from '../../components/PublicNavbar';
import PublicFooter from '../../components/PublicFooter';
import { ShoppingBag, Star, ArrowRight, Sparkles, ShieldCheck, Clock } from 'lucide-react';

type ProductCardProps = {
  product: StoreProduct;
};

type CategoryCardProps = {
  category: StoreCategory;
};

/**
 * Reading-time badges: the product data has no reading-time field, so the
 * badge shows what the data does have — the format and the file size
 * (e.g. "PDF · 252 KB"). Rating + review count are shown alongside.
 */
const ProductCard: React.FC<ProductCardProps> = ({ product }) => (
  <Link
    to={`/store/product/${product.id}`}
    className="group card bg-white border border-[#E5E7EB] rounded-3xl overflow-hidden hover:border-[#0E745E]/50 hover:shadow-xl hover:-translate-y-1 transition"
  >
    <div className="relative h-56 overflow-hidden bg-[#071A16]">
      <img src={product.coverImage} alt={product.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#071A16]/80 via-transparent to-transparent" />
      <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-[11px] font-bold uppercase tracking-wider text-[#071A16]">
          {product.type}
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-[11px] font-bold text-white">
          <Clock size={11} /> {product.fileSize}
        </span>
      </div>
    </div>
    <div className="p-5 space-y-3">
      <h3 className="font-display text-lg font-bold text-[#071A16] group-hover:text-[#0E745E] transition leading-snug">
        {product.title}
      </h3>
      <p className="text-sm text-[#071A16]/60 leading-relaxed line-clamp-2">{product.shortDescription}</p>
      <div className="flex items-center justify-between text-sm pt-1 border-t border-[#E5E7EB]">
        <span className="font-display text-xl font-bold text-[#071A16]">${product.price}</span>
        <span className="flex items-center gap-1 text-[#071A16]/70">
          <Star size={14} className="text-[#C89B3C] fill-[#C89B3C]" /> {product.rating}
          <span className="text-xs text-[#071A16]/45">({product.reviews})</span>
        </span>
      </div>
    </div>
  </Link>
);

const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => (
  <Link
    to={`/store/category/${category.id}`}
    className="relative bg-white border border-[#E5E7EB] rounded-3xl p-6 overflow-hidden hover:border-[#0E745E]/50 hover:shadow-lg transition group"
  >
    <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#0E745E]/10 blur-2xl" />
    <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#0E745E]">{category.tagline}</span>
    <h3 className="font-display text-xl font-bold text-[#071A16] mt-2 mb-2 group-hover:text-[#0E745E] transition">{category.name}</h3>
    <p className="text-sm text-[#071A16]/60 leading-relaxed">{category.description}</p>
    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0E745E]">
      Browse category <ArrowRight size={13} />
    </span>
  </Link>
);

const KnowledgeStoreHome: React.FC = () => {
  const featured = STORE_PRODUCTS.filter(product => product.isFeatured);
  const bestSellers = STORE_PRODUCTS.filter(product => product.isBestSeller);
  const [categoryFilter, setCategoryFilter] = useState<'all' | StoreCategoryId>('all');

  const filteredProducts = useMemo(
    () => (categoryFilter === 'all' ? STORE_PRODUCTS : STORE_PRODUCTS.filter(p => p.categoryId === categoryFilter)),
    [categoryFilter]
  );

  const filterOptions: { id: 'all' | StoreCategoryId; label: string }[] = [
    { id: 'all', label: 'All Products' },
    ...STORE_CATEGORIES.map(c => ({ id: c.id as StoreCategoryId, label: c.name })),
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F3] font-sans text-[#071A16]">
      <PublicNavbar />

      <main className="pb-20">
        {/* Editorial masthead */}
        <section className="max-w-7xl mx-auto px-6 pt-14 pb-12 grid lg:grid-cols-[1.2fr,0.8fr] gap-10 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#0E745E]/[0.07] border border-[#0E745E]/25 rounded-full text-[#0E745E] text-[10px] font-bold uppercase tracking-[0.3em]">
              <Sparkles size={14} /> Premium Knowledge Marketplace
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.1]">
              Knowledge Store
              <span className="block text-[#0E745E]">Designed for mastery.</span>
            </h1>
            <p className="text-lg text-[#071A16]/65 leading-relaxed max-w-xl">
              Curated digital products for faith, modern skills, and career growth. Built for learners who value depth, clarity, and premium delivery.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#library"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Explore products <ArrowRight size={14} />
              </a>
              <Link
                to="/register"
                className="px-6 py-3 border border-[#071A16]/15 text-[#071A16] rounded-full text-xs font-bold uppercase tracking-wider hover:bg-white transition"
              >
                Create account
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-sm text-[#071A16]/65">
              <span className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#0E745E]" /> Secure downloads
              </span>
              <span className="flex items-center gap-2">
                <ShoppingBag size={18} className="text-[#0E745E]" /> Verified purchases only
              </span>
            </div>
          </div>

          {featured[0] && (
            <div className="bg-[#071A16] rounded-[2rem] p-6 sm:p-7">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-white">Featured Bundle</h2>
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#E5B85B]">Editor&apos;s pick</span>
              </div>
              <ProductCard product={featured[0]} />
            </div>
          )}
        </section>

        {/* Featured products */}
        <section id="featured" className="max-w-7xl mx-auto px-6 mt-8">
          <div className="flex items-center justify-between gap-4 mb-6 border-t border-[#E5E7EB] pt-10">
            <h2 className="font-display text-3xl font-bold">Featured products</h2>
            <Link to="/store/category/islamic" className="text-xs uppercase tracking-[0.3em] text-[#0E745E] hover:text-[#0A5948] font-bold">
              View all
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Shop by category */}
        <section className="max-w-7xl mx-auto px-6 mt-16">
          <h2 className="font-display text-3xl font-bold mb-6">Shop by category</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STORE_CATEGORIES.map(category => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </section>

        {/* Filterable library — editorial magazine grid */}
        <section id="library" className="max-w-7xl mx-auto px-6 mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="eyebrow">The Library</span>
              <h2 className="font-display text-3xl font-bold mt-3">Browse everything</h2>
              <p className="text-[#071A16]/60 mt-2 max-w-xl text-sm leading-relaxed">
                Every guide, course and bundle in the store — filter by category to find what fits your next step.
              </p>
            </div>
            <span className="text-sm text-[#071A16]/55">{filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Filter products by category">
            {filterOptions.map(option => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={categoryFilter === option.id}
                onClick={() => setCategoryFilter(option.id)}
                className={`chip rounded-full border px-4 py-2 text-sm font-bold transition-all ${
                  categoryFilter === option.id
                    ? 'border-[#0E745E] bg-[#0E745E] text-white'
                    : 'border-[#E5E7EB] bg-white text-[#071A16]/70 hover:border-[#0E745E]/50 hover:text-[#0E745E]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          {filteredProducts.length === 0 ? (
            <p className="text-center text-[#071A16]/55 py-12 bg-white border border-[#E5E7EB] rounded-3xl">
              No products in this category yet.
            </p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* Best sellers */}
        <section className="max-w-7xl mx-auto px-6 mt-16">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-3xl font-bold">Best sellers</h2>
            <Link to="/store/category/modern" className="text-xs uppercase tracking-[0.3em] text-[#0E745E] hover:text-[#0A5948] font-bold">
              See best sellers
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bestSellers.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section className="max-w-7xl mx-auto px-6 mt-16">
          <div className="bg-[#071A16] rounded-[2rem] p-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">Testimonials</h2>
                <p className="text-white/60">Trusted by educators, career coaches, and builders.</p>
              </div>
              <Link to="/store/dashboard" className="text-xs uppercase tracking-[0.3em] text-[#E5B85B] hover:text-white font-bold">
                Join the community
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-6 mt-6">
              {STORE_TESTIMONIALS.map(testimonial => (
                <figure key={testimonial.id} className="bg-white/[0.06] border border-white/10 rounded-2xl p-5">
                  <blockquote className="text-sm text-white/85 leading-relaxed">“{testimonial.quote}”</blockquote>
                  <figcaption className="mt-4 text-xs uppercase tracking-[0.2em] text-[#E5B85B] font-bold">
                    {testimonial.name} · {testimonial.role}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="max-w-7xl mx-auto px-6 mt-16">
          <div className="bg-white border border-[#E5E7EB] rounded-[2rem] p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl font-bold">Ready to launch your knowledge library?</h2>
              <p className="text-[#071A16]/60 mt-1">Start with a few premium assets, test, then expand with confidence.</p>
            </div>
            <Link to="/register" className="px-6 py-3 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap">
              Start now
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};

export default KnowledgeStoreHome;
