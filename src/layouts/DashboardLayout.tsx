import { useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiBox, FiCreditCard, FiGrid, FiHome, FiList, FiLogOut, FiMenu, FiPlusSquare, FiShoppingBag,
  FiShoppingCart, FiUser, FiUsers, FiX,
} from 'react-icons/fi';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import { Avatar } from '../components/ui';
import AiAssistant from '../components/AiAssistant';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { Role } from '../types';

interface NavItem { to: string; label: string; icon: ReactNode; end?: boolean }

const nav: Record<Role, NavItem[]> = {
  admin: [
    { to: '/dashboard/admin', label: 'Overview', icon: <FiGrid />, end: true },
    { to: '/dashboard/admin/managers', label: 'Manage Store Managers', icon: <FiUsers /> },
    { to: '/dashboard/admin/transactions', label: 'Transactions', icon: <FiCreditCard /> },
    { to: '/dashboard/admin/profile', label: 'Profile', icon: <FiUser /> },
  ],
  manager: [
    { to: '/dashboard/manager', label: 'Overview', icon: <FiGrid />, end: true },
    { to: '/dashboard/manager/my-store', label: 'My Store', icon: <FiBox /> },
    { to: '/dashboard/manager/add-product', label: 'Add Products', icon: <FiPlusSquare /> },
    { to: '/dashboard/manager/orders', label: 'Manage Orders', icon: <FiList /> },
    { to: '/dashboard/manager/profile', label: 'Profile', icon: <FiUser /> },
  ],
  customer: [
    { to: '/dashboard/customer', label: 'Overview', icon: <FiGrid />, end: true },
    { to: '/dashboard/customer/cart', label: 'My Cart', icon: <FiShoppingCart /> },
    { to: '/dashboard/customer/orders', label: 'My Orders', icon: <FiShoppingBag /> },
    { to: '/dashboard/customer/profile', label: 'Profile', icon: <FiUser /> },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  const items = nav[user.role];
  const link = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-sun-400 text-brand-900' : 'text-brand-100 hover:bg-white/10'}`;

  const sidebar = (
    <div className="flex h-full flex-col bg-brand-900 p-4">
      <div className="mb-8 px-1 pt-1"><Logo light /></div>
      <nav className="flex-1 space-y-1" onClick={() => setOpen(false)} aria-label="Dashboard">
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.end} className={link}>
            <span className="text-lg">{i.icon}</span>
            {i.label}
            {i.to.endsWith('/cart') && count > 0 && <span className="ml-auto rounded-full bg-white px-2 text-xs font-bold text-brand-900">{count}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-white/10 pt-4">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-brand-100 hover:bg-white/10"><FiHome className="text-lg" /> Back to Website</Link>
        <button onClick={() => { logout(); toast.success('Logged out'); navigate('/'); }} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-300 hover:bg-white/10"><FiLogOut className="text-lg" /> Logout</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-neutral-950">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-stone-200 bg-white/90 px-4 backdrop-blur sm:px-6 dark:border-neutral-800 dark:bg-neutral-900/90">
          <div className="flex items-center gap-3">
            <button className="grid size-10 place-items-center rounded-xl hover:bg-stone-100 lg:hidden dark:hover:bg-neutral-800" onClick={() => setOpen((o) => !o)} aria-label="Toggle sidebar">
              {open ? <FiX className="size-5" /> : <FiMenu className="size-5" />}
            </button>
            <h1 className="font-sans text-lg font-bold capitalize text-brand-900 dark:text-brand-100">{user.role} Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold leading-tight text-brand-900 dark:text-brand-100">{user.name}</p>
              <p className="text-xs capitalize text-stone-500 dark:text-neutral-400">{user.role}</p>
            </div>
            <ThemeToggle />
            <Avatar name={user.name} src={user.photoURL} size="size-10" />
          </div>
        </header>

        <main className="w-full p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
      {user.role === 'customer' && <AiAssistant />}
    </div>
  );
}