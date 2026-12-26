import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiGrid, FiLogOut, FiMenu, FiShoppingCart, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { Avatar } from './ui';
import { dashboardPath, useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-brand-100 text-brand-800 dark:bg-brand-900/60 dark:text-brand-100' : 'text-stone-700 hover:bg-brand-50 hover:text-brand-800 dark:text-neutral-300 dark:hover:bg-brand-900/40 dark:hover:text-brand-100'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setMenu(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const handleLogout = () => {
    logout();
    setMenu(false);
    setOpen(false);
    toast.success('Logged out');
    navigate('/');
  };

  const cartTo = user ? '/dashboard/customer/cart' : '/login';

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-cream/90 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/90">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLink to="/" end className={linkCls}>Home</NavLink>
          <NavLink to="/shop" className={linkCls}>Shop</NavLink>
          {user ? (
            <NavLink to={dashboardPath(user.role)} className={linkCls}>Dashboard</NavLink>
          ) : (
            <>
              <NavLink to="/login" className={linkCls}>Login</NavLink>
              <NavLink to="/register" className={linkCls}>Register</NavLink>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to={cartTo} className="relative grid size-10 place-items-center rounded-xl text-brand-800 transition hover:bg-brand-100 dark:text-brand-100 dark:hover:bg-neutral-800" aria-label={`Cart, ${count} items`}>
            <FiShoppingCart className="size-5" />
            <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-sun-400 px-1 text-[11px] font-bold leading-5 text-brand-900">
              {count}
            </span>
          </Link>

          {user && (
            <div className="relative" ref={ref}>
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-full p-0.5 ring-2 ring-brand-200 transition hover:ring-brand-500" aria-label="Profile menu">
                <Avatar name={user.name} src={user.photoURL} />
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
                  <div className="border-b border-stone-100 p-4 dark:border-neutral-800">
                    <p className="truncate font-bold text-brand-900 dark:text-brand-100">{user.name}</p>
                    <p className="truncate text-xs text-stone-500 dark:text-neutral-400">{user.email}</p>
                    <span className="badge mt-2 bg-brand-100 capitalize text-brand-800 dark:bg-brand-900/60 dark:text-brand-100">{user.role}</span>
                  </div>
                  <Link to={dashboardPath(user.role)} onClick={() => setMenu(false)} className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-brand-50 dark:hover:bg-neutral-800">
                    <FiGrid /> Dashboard
                  </Link>
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40">
                    <FiLogOut /> Logout
                  </button>
                </div>
              )}
            </div>
          )}

          <button className="grid size-10 place-items-center rounded-xl hover:bg-brand-100 dark:hover:bg-neutral-800 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <FiX className="size-5" /> : <FiMenu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-stone-200 bg-cream px-4 py-3 md:hidden dark:border-neutral-800 dark:bg-neutral-950" aria-label="Mobile">
          <div className="flex flex-col gap-1" onClick={() => setOpen(false)}>
            <NavLink to="/" end className={linkCls}>Home</NavLink>
            <NavLink to="/shop" className={linkCls}>Shop</NavLink>
            {user ? (
              <>
                <NavLink to={dashboardPath(user.role)} className={linkCls}>Dashboard</NavLink>
                <button onClick={handleLogout} className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40">Logout</button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkCls}>Login</NavLink>
                <NavLink to="/register" className={linkCls}>Register</NavLink>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}