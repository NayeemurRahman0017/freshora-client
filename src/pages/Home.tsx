import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiShield, FiTag, FiTruck, FiStar, FiSearch, FiShoppingCart, FiCreditCard, FiPackage } from 'react-icons/fi';
import { FaLeaf, FaQuoteLeft } from 'react-icons/fa6';
import { useFetch } from '../hooks/useFetch';
import type { Category, Product, Review } from '../types';
import ProductCard from '../components/ProductCard';
import { EmptyState, ErrorState, ProductCardSkeleton, Reveal, SectionHeading, Skeleton } from '../components/ui';
import { categoryEmoji, fmtDate, money, PLACEHOLDER_IMG } from '../lib/utils';

const slides = [
  { emoji: '🥬 🍅 🥕', title: 'Farm-fresh vegetables, straight to your kitchen', text: 'Hand-picked produce from trusted local stores, delivered the same day.', bg: 'from-brand-800 via-brand-700 to-brand-600' },
  { emoji: '🍚 🫘 🥚', title: 'Stock your pantry at honest prices', text: 'Rice, lentils, oil and everyday staples with weekly offers you can count on.', bg: 'from-amber-700 via-amber-600 to-sun-500' },
  { emoji: '🍎 🥛 🧀', title: 'Fruits, dairy and more in one basket', text: 'Compare stores, fill your cart and pay securely with cash or online.', bg: 'from-emerald-800 via-teal-700 to-emerald-600' },
];

function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, []);
  const s = slides[i];
  return (
    <section className={`relative overflow-hidden bg-linear-to-br ${s.bg} text-white transition-colors duration-700`} aria-roledescription="carousel">
      <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-32 left-10 size-96 rounded-full bg-sun-400/20 blur-3xl" />
      <div className="container-x relative grid min-h-120 items-center gap-8 py-14 md:grid-cols-2 lg:min-h-136">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.5 }}>
            <span className="badge mb-4 bg-white/15 text-white backdrop-blur"><FaLeaf className="mr-1.5" /> Freshora Marketplace</span>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">{s.title}</h1>
            <p className="mt-5 max-w-lg text-lg text-white/85">{s.text}</p>
            <Link to="/shop" className="btn-accent mt-8 px-7 py-3 text-base">Shop Now</Link>
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div key={`e${i}`} initial={{ opacity: 0, scale: 0.8, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.5 }} className="hidden justify-center md:flex">
            <div className="grid size-72 place-items-center rounded-[3rem] border border-white/20 bg-white/10 text-6xl shadow-2xl backdrop-blur lg:size-80">
              <motion.span animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}>{s.emoji}</motion.span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-3">
        <button onClick={() => setI((i + slides.length - 1) % slides.length)} className="grid size-9 place-items-center rounded-full bg-white/15 hover:bg-white/30" aria-label="Previous slide"><FiChevronLeft /></button>
        {slides.map((_, n) => (
          <button key={n} onClick={() => setI(n)} aria-label={`Slide ${n + 1}`} className={`h-2.5 rounded-full transition-all ${n === i ? 'w-8 bg-sun-400' : 'w-2.5 bg-white/50'}`} />
        ))}
        <button onClick={() => setI((i + 1) % slides.length)} className="grid size-9 place-items-center rounded-full bg-white/15 hover:bg-white/30" aria-label="Next slide"><FiChevronRight /></button>
      </div>
    </section>
  );
}

function Categories() {
  const { data, loading } = useFetch<Category[]>('/categories');
  return (
    <section className="container-x pt-20">
      <SectionHeading eyebrow="Browse" title="Shop by Category" subtitle="Everything your kitchen needs, neatly organised." />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)
          : data?.map((c, n) => (
              <Reveal key={c._id} delay={n * 0.04}>
                <Link to={`/shop?category=${encodeURIComponent(c.name)}`} className="card flex h-28 flex-col items-center justify-center gap-2 text-center transition hover:-translate-y-1 hover:border-brand-500 hover:shadow-lg">
                  <span className="text-3xl">{c.icon || categoryEmoji[c.name] || '🛒'}</span>
                  <span className="px-1 text-xs font-bold text-brand-900 dark:text-brand-100">{c.name}</span>
                </Link>
              </Reveal>
            ))}
      </div>
    </section>
  );
}

function Featured() {
  const { data, loading, error, reload } = useFetch<Product[]>('/products/featured');
  return (
    <section className="container-x pt-20">
      <SectionHeading eyebrow="Fresh picks" title="Featured Products" subtitle="Newly stocked favourites from our partner stores." />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}</div>
      ) : data && data.length ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.map((p, n) => <Reveal key={p._id} delay={(n % 4) * 0.06} className="h-full"><ProductCard product={p} /></Reveal>)}
          </div>
          <div className="mt-10 text-center"><Link to="/shop" className="btn-outline">View All Products</Link></div>
        </>
      ) : <EmptyState title="No products available yet" message="Our stores are restocking. Please check back soon." />}
    </section>
  );
}

function Offers() {
  const { data, loading } = useFetch<Product[]>('/products/offers');
  if (!loading && (!data || data.length === 0)) return null;
  return (
    <section className="mt-20 bg-brand-50 py-20 dark:bg-brand-900/40">
      <div className="container-x">
        <SectionHeading eyebrow="Save more" title="Special Offers" subtitle="Limited-time discounts on everyday essentials." />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-44" />)
            : data!.map((p, n) => (
                <Reveal key={p._id} delay={(n % 3) * 0.07} className="h-full">
                  <motion.div whileHover={{ y: -5 }} className="card flex h-full overflow-hidden">
                    <div className="relative w-2/5 shrink-0">
                      <img src={p.image} alt={p.name} loading="lazy" onError={(e) => ((e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMG)} className="size-full object-cover" />
                      <span className="badge absolute left-2 top-2 bg-red-600 text-white">{p.discountPercent}% OFF</span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-xs font-bold uppercase text-brand-600 dark:text-brand-400">{p.category}</p>
                      <h3 className="mt-1 line-clamp-1 font-sans text-base font-bold text-brand-900 dark:text-brand-100">{p.name}</h3>
                      <p className="text-xs text-stone-500 dark:text-neutral-400">Save {money(p.price - p.finalPrice)} per {p.unit}</p>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl font-bold text-brand-800 dark:text-brand-100">{money(p.finalPrice)}</span>
                        <span className="text-sm text-stone-400 dark:text-neutral-500 line-through">{money(p.price)}</span>
                      </div>
                      <Link to={`/product/${p._id}`} className="btn-primary btn-sm mt-auto self-start">Shop Now</Link>
                    </div>
                  </motion.div>
                </Reveal>
              ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { icon: <FiSearch />, t: 'Browse & Search', d: 'Explore stores and find products by category or name.' },
    { icon: <FiShoppingCart />, t: 'Fill Your Cart', d: 'Add items, adjust quantities and see live totals.' },
    { icon: <FiCreditCard />, t: 'Checkout Securely', d: 'Pay by Cash on Delivery or online with SSLCommerz.' },
    { icon: <FiPackage />, t: 'Receive & Track', d: 'Follow your order status until it reaches your door.' },
  ];
  return (
    <section className="container-x pt-20">
      <SectionHeading eyebrow="Simple process" title="How Freshora Works" subtitle="From browsing to doorstep delivery in four easy steps." />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, n) => (
          <Reveal key={s.t} delay={n * 0.08} className="h-full">
            <div className="card relative h-full p-6 text-center">
              <span className="absolute -top-3 left-1/2 grid size-7 -translate-x-1/2 place-items-center rounded-full bg-sun-400 text-xs font-bold text-brand-900">{n + 1}</span>
              <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-brand-100 text-2xl text-brand-700 dark:bg-brand-900/60 dark:text-brand-200">{s.icon}</span>
              <h3 className="font-sans text-lg font-bold text-brand-900 dark:text-brand-100">{s.t}</h3>
              <p className="mt-2 text-sm text-stone-600 dark:text-neutral-400">{s.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function WhyChoose() {
  const items = [
    { icon: <FaLeaf />, t: 'Fresh & Quality Products', d: 'Sourced daily from verified local stores.' },
    { icon: <FiTag />, t: 'Affordable Prices', d: 'Compare stores and enjoy regular discounts.' },
    { icon: <FiTruck />, t: 'Fast Home Delivery', d: 'Groceries at your door, free above ৳1,500.' },
    { icon: <FiShield />, t: 'Secure Payment System', d: 'Protected by SSLCommerz or pay on delivery.' },
  ];
  return (
    <section className="mt-20 bg-brand-900 py-20 text-white">
      <div className="container-x">
        <Reveal className="mb-10 text-center">
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-sun-400">Our promise</p>
          <h2 className="section-title text-white!">Why Choose Freshora?</h2>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((x, n) => (
            <Reveal key={x.t} delay={n * 0.08} className="h-full">
              <motion.div whileHover={{ y: -5 }} className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
                <span className="mb-4 grid size-12 place-items-center rounded-xl bg-sun-400 text-xl text-brand-900">{x.icon}</span>
                <h3 className="font-sans text-lg font-bold">{x.t}</h3>
                <p className="mt-2 text-sm text-brand-100">{x.d}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const { data, loading } = useFetch<Review[]>('/reviews/featured');
  const reviews = data ?? [];
  return (
    <section className="container-x pt-20">
      <SectionHeading
        eyebrow="Loved by families"
        title="What Our Customers Say"
        subtitle="Real reviews from shoppers who received their orders through Freshora."
      />
      {loading ? (
        <div className="grid gap-6 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-56" />)}
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon="⭐"
          title="No reviews yet"
          message="Reviews are written by customers after their order arrives — yours could be the first."
          action={{ to: '/shop', label: 'Start shopping' }}
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {reviews.map((r, n) => (
            <Reveal key={r._id} delay={(n % 3) * 0.08} className="h-full">
              <div className="card flex h-full flex-col p-6">
                <FaQuoteLeft className="text-2xl text-sun-500" />
                <p className="mt-4 flex-1 text-stone-700 dark:text-neutral-300">{r.comment}</p>
                <div className="mt-5 flex items-center gap-3 border-t border-stone-100 dark:border-neutral-800 pt-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-700 font-bold text-white">
                    {(r.customerName || '?').charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand-900 dark:text-brand-100">{r.customerName}</p>
                    <p className="truncate text-xs text-stone-500 dark:text-neutral-400">
                      {r.productName ? `on ${r.productName}` : fmtDate(r.createdAt)}
                    </p>
                  </div>
                  <span className="ml-auto flex shrink-0 text-sun-500" title={`${r.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <FiStar key={i} className={i < r.rating ? 'fill-current' : 'opacity-30'} />
                    ))}
                  </span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

function CallToAction() {
  return (
    <section className="container-x pt-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-brand-700 to-brand-600 px-6 py-14 text-center text-white sm:px-12">
          <div className="pointer-events-none absolute -right-10 -top-10 size-56 rounded-full bg-sun-400/25 blur-2xl" />
          <h2 className="section-title text-white!">Own a grocery store?</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">Join Freshora as a Store Manager, list your products and reach thousands of nearby customers.</p>
          <Link to="/register" className="btn-accent mt-7 px-7 py-3">Become a Store Manager</Link>
        </div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <Featured />
      <Offers />
      <HowItWorks />
      <WhyChoose />
      <CallToAction />
      <Testimonials />
    </>
  );
}