import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFilter, FiSearch, FiX } from 'react-icons/fi';
import { useFetch } from '../hooks/useFetch';
import type { Category, Paginated, Product, Store } from '../types';
import ProductCard from '../components/ProductCard';
import { EmptyState, ErrorState, Pagination, ProductCardSkeleton } from '../components/ui';

const LIMIT = 12;

export default function Shop() {
  const [sp, setSp] = useSearchParams();
  const [search, setSearch] = useState(sp.get('q') ?? '');
  const [showFilters, setShowFilters] = useState(false);

  const get = (k: string) => sp.get(k) ?? '';
  const page = Number(get('page')) || 1;

  const setParam = (updates: Record<string, string>, keepPage = false) => {
    const next = new URLSearchParams(sp);
    Object.entries(updates).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!keepPage) next.delete('page');
    setSp(next, { replace: true });
  };

  // debounce typing in the search box
  useEffect(() => {
    const t = setTimeout(() => {
      if (search !== get('q')) setParam({ q: search });
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const { data: categories } = useFetch<Category[]>('/categories');
  const { data: stores } = useFetch<Store[]>('/products/stores');
  const { data, loading, error, reload } = useFetch<Paginated<Product>>('/products', {
    q: get('q'), category: get('category'), store: get('store'), min: get('min'), max: get('max'),
    sort: get('sort') || 'newest', stock: get('stock'), offer: get('offer'), page, limit: LIMIT,
  });

  const activeCount = ['category', 'store', 'min', 'max', 'stock', 'offer', 'q'].filter((k) => get(k)).length;
  const clearAll = () => { setSearch(''); setSp(new URLSearchParams(), { replace: true }); };

  const filters = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 font-sans text-sm font-bold uppercase tracking-wide text-stone-500 dark:text-neutral-400">Category</h3>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setParam({ category: '' })} className={`btn btn-sm ${!get('category') ? 'bg-brand-700 text-white' : 'border border-stone-300 bg-white hover:bg-brand-50 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:bg-brand-900/40'}`}>All</button>
          {categories?.map((c) => (
            <button key={c._id} onClick={() => setParam({ category: get('category') === c.name ? '' : c.name })} className={`btn btn-sm ${get('category') === c.name ? 'bg-brand-700 text-white' : 'border border-stone-300 bg-white hover:bg-brand-50 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:bg-brand-900/40'}`}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="store">Store</label>
        <select id="store" className="input" value={get('store')} onChange={(e) => setParam({ store: e.target.value })}>
          <option value="">All stores</option>
          {stores?.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
      </div>

      <div>
        <p className="label">Price range (৳)</p>
        <div className="flex items-center gap-2">
          <input type="number" min={0} placeholder="Min" className="input" defaultValue={get('min')} key={`min${get('min')}`} onBlur={(e) => setParam({ min: e.target.value })} />
          <span className="text-stone-400 dark:text-neutral-500">–</span>
          <input type="number" min={0} placeholder="Max" className="input" defaultValue={get('max')} key={`max${get('max')}`} onBlur={(e) => setParam({ max: e.target.value })} />
        </div>
      </div>

      <div className="space-y-3">
        <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
          <input type="checkbox" className="size-4 accent-brand-700" checked={get('stock') === 'true'} onChange={(e) => setParam({ stock: e.target.checked ? 'true' : '' })} /> In stock only
        </label>
        <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
          <input type="checkbox" className="size-4 accent-brand-700" checked={get('offer') === 'true'} onChange={(e) => setParam({ offer: e.target.checked ? 'true' : '' })} /> On offer only
        </label>
      </div>

      {activeCount > 0 && <button onClick={clearAll} className="btn-outline w-full"><FiX /> Clear all filters</button>}
    </div>
  );

  return (
    <div className="container-x py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-brand-900 dark:text-brand-100">Shop Groceries</h1>
        <p className="mt-2 text-stone-600 dark:text-neutral-400">Search, filter and sort products from every Freshora store.</p>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-neutral-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products, categories or stores…" className="input pl-11" aria-label="Search products" />
        </div>
        <select className="input sm:w-56" value={get('sort') || 'newest'} onChange={(e) => setParam({ sort: e.target.value })} aria-label="Sort products">
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="discount">Biggest discount</option>
          <option value="name">Name: A–Z</option>
        </select>
        <button className="btn-outline lg:hidden" onClick={() => setShowFilters((s) => !s)}><FiFilter /> Filters {activeCount > 0 && `(${activeCount})`}</button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside className={`${showFilters ? 'block' : 'hidden'} card h-fit p-5 lg:sticky lg:top-24 lg:block`}>{filters}</aside>

        <section aria-live="polite">
          {error ? <ErrorState message={error} onRetry={reload} /> : loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}</div>
          ) : data && data.products.length ? (
            <>
              <p className="mb-4 text-sm text-stone-600 dark:text-neutral-400">Showing {(data.page - 1) * LIMIT + 1}–{(data.page - 1) * LIMIT + data.products.length} of {data.total} products</p>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {data.products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={(p) => { setParam({ page: String(p) }, true); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
            </>
          ) : activeCount > 0 ? (
            <div>
              <EmptyState icon="🔍" title="No results found" message="We couldn't find any products matching your search or filters. Try different keywords or clear the filters." />
              <div className="mt-4 text-center"><button onClick={clearAll} className="btn-outline">Clear all filters</button></div>
            </div>
          ) : (
            <EmptyState icon="🧺" title="No products available" message="Stores haven't listed any products yet. Please check back soon." />
          )}
        </section>
      </div>
    </div>
  );
}