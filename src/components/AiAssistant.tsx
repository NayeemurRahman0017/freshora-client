import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiMessageCircle, FiSend, FiX } from 'react-icons/fi';
import { api, errMsg } from '../lib/api';
import { money, PLACEHOLDER_IMG } from '../lib/utils';
import { useAddToCart } from '../hooks/useAddToCart';
import type { Product } from '../types';

interface Msg {
  role: 'user' | 'assistant';
  content: string;
  products?: Product[];
  error?: boolean;
}

const SUGGESTIONS = [
  'Plan a weekly shopping list for 4 people',
  'What do I need to make chicken curry?',
  'Suggest healthy breakfast items',
  'How many eggs are in a dozen & how much rice per person?',
];

// minimal **bold** / list rendering without extra dependencies
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, i) => {
        const parts = line.split(/(\*\*[^*]+\*\*)/g).map((p, j) =>
          p.startsWith('**') && p.endsWith('**') ? <strong key={j}>{p.slice(2, -2)}</strong> : <span key={j}>{p}</span>
        );
        return <p key={i} className={line.trim() === '' ? 'h-2' : 'leading-relaxed'}>{parts}</p>;
      })}
    </>
  );
}

export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'assistant', content: "Hi! I'm **Basket Buddy** 🥬 Ask me about groceries, meal ideas, weekly lists or product alternatives." },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  const add = useAddToCart();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const next: Msg[] = [...messages, { role: 'user', content }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const history = next.filter((m) => !m.error).map(({ role, content }) => ({ role, content }));
      const { data } = await api.post<{ reply: string; products: Product[] }>('/ai/chat', { messages: history });
      setMessages((m) => [...m, { role: 'assistant', content: data.reply, products: data.products }]);
    } catch (e) {
      setMessages((m) => [...m, { role: 'assistant', content: errMsg(e, 'The assistant is unavailable right now.'), error: true }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-brand-700 px-5 py-3.5 text-sm font-bold text-white shadow-xl hover:bg-brand-800"
        aria-label="Open AI grocery assistant"
      >
        {open ? <FiX className="size-5" /> : <FiMessageCircle className="size-5" />}
        <span className="hidden sm:inline">{open ? 'Close' : 'Ask AI'}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            className="fixed inset-x-3 bottom-24 z-50 flex h-128 max-h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-3xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-2xl sm:inset-x-auto sm:right-5 sm:w-[24rem]"
            aria-label="AI grocery assistant"
          >
            <header className="flex items-center gap-3 bg-brand-700 px-4 py-3 text-white">
              <span className="grid size-9 place-items-center rounded-full bg-sun-400 text-lg">🥬</span>
              <div>
                <p className="font-bold leading-tight">Basket Buddy</p>
                <p className="text-xs text-brand-100">AI grocery assistant · powered by Gemini</p>
              </div>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto bg-cream dark:bg-neutral-950 p-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] space-y-2 rounded-2xl px-3.5 py-2.5 text-sm ${m.role === 'user' ? 'bg-brand-700 text-white' : m.error ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400' : 'bg-white dark:bg-neutral-900 text-ink shadow-sm'}`}>
                    <Rich text={m.content} />
                    {m.products && m.products.length > 0 && (
                      <ul className="space-y-2 pt-1">
                        {m.products.map((p) => (
                          <li key={p._id} className="flex items-center gap-2 rounded-xl border border-stone-200 dark:border-neutral-800 bg-cream dark:bg-neutral-950 p-2">
                            <img src={p.image} alt="" onError={(e) => ((e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMG)} className="size-12 rounded-lg object-cover" />
                            <div className="min-w-0 flex-1">
                              <Link to={`/product/${p._id}`} onClick={() => setOpen(false)} className="line-clamp-1 text-xs font-bold hover:underline">{p.name}</Link>
                              <p className="text-xs text-stone-500 dark:text-neutral-400">{money(p.finalPrice)} / {p.unit}{p.stock <= 0 && ' · out of stock'}</p>
                            </div>
                            <button disabled={p.stock <= 0} onClick={() => add(p)} className="btn-primary btn-sm">Add</button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="flex gap-1 rounded-2xl bg-white dark:bg-neutral-900 px-4 py-3 shadow-sm" aria-label="Assistant is typing">
                    {[0, 1, 2].map((d) => (
                      <motion.span key={d} className="size-2 rounded-full bg-brand-600" animate={{ opacity: [0.25, 1, 0.25] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.18 }} />
                    ))}
                  </div>
                </div>
              )}
              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-full border border-brand-200 bg-white dark:bg-neutral-900 px-3 py-1.5 text-left text-xs font-medium text-brand-800 dark:text-brand-100 hover:bg-brand-50 dark:hover:bg-neutral-800">
                      {s}
                    </button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder="Ask about groceries…" className="input" aria-label="Message" />
              <button className="btn-primary px-3.5" disabled={loading || !input.trim()} aria-label="Send">
                <FiSend />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}