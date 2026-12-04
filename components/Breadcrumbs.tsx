import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/**
 * Breadcrumbs for content pages (tools, articles, Quran reader).
 * Renders a visible trail — Home › Section › Page — and writes the
 * matching schema.org BreadcrumbList JSON-LD into <head> so search
 * engines can show the trail in results. The script is removed when
 * the component unmounts.
 */

export interface BreadcrumbItem {
  label: string;
  /** Omitted for the current page (the last item). */
  path?: string;
}

const SITE_URL = 'https://mohammadiacademy.org';

const Breadcrumbs: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => {
  React.useEffect(() => {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.label,
        ...(item.path ? { item: `${SITE_URL}${item.path}` } : {}),
      })),
    };
    let el = document.head.querySelector<HTMLScriptElement>('script#breadcrumb-jsonld');
    if (!el) {
      el = document.createElement('script');
      el.id = 'breadcrumb-jsonld';
      el.type = 'application/ld+json';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(data);
    return () => {
      document.head.querySelector<HTMLScriptElement>('script#breadcrumb-jsonld')?.remove();
    };
    // Stringify the items: the array literal is a new reference on every
    // parent render, but the trail itself only changes with the route.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(items)]);

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight size={13} className="text-[#071A16]/40" aria-hidden="true" />}
              {item.path && !isLast ? (
                <Link to={item.path} className="font-bold tool-emerald-text hover:underline">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'font-bold text-[#071A16]/70' : 'font-bold tool-emerald-text'}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
