import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import Logo from './Logo';

const socials = [
  { icon: FaFacebookF, label: 'Facebook', href: 'https://facebook.com' },
  { icon: FaXTwitter, label: 'X', href: 'https://x.com' },
  { icon: FaInstagram, label: 'Instagram', href: 'https://instagram.com' },
  { icon: FaLinkedinIn, label: 'LinkedIn', href: 'https://linkedin.com' },
];

export default function Footer() {
  return (
    <footer className="mt-20 bg-brand-900 text-brand-100">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-200">
            Fresh groceries from trusted local stores, delivered to your doorstep. Shop smart, eat well, save time.
          </p>
          <div className="mt-5 flex gap-2">
            {socials.map(({ icon: Icon, label, href }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-sun-400 hover:text-brand-900">
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="mb-4 font-sans text-sm font-bold uppercase tracking-widest text-sun-400">Quick Links</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="hover:text-sun-400" to="/">Home</Link></li>
            <li><Link className="hover:text-sun-400" to="/shop">Shop</Link></li>
            <li><Link className="hover:text-sun-400" to="/login">Login</Link></li>
            <li><Link className="hover:text-sun-400" to="/register">Register</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-sans text-sm font-bold uppercase tracking-widest text-sun-400">Categories</h4>
          <ul className="space-y-2.5 text-sm">
            {['Fruits', 'Vegetables', 'Dairy & Eggs', 'Staples'].map((c) => (
              <li key={c}><Link className="hover:text-sun-400" to={`/shop?category=${encodeURIComponent(c)}`}>{c}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-sans text-sm font-bold uppercase tracking-widest text-sun-400">Contact</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2"><FiMapPin className="mt-0.5 shrink-0" /> Dhanmondi, Dhaka 1209, Bangladesh</li>
            <li className="flex items-center gap-2"><FiPhone className="shrink-0" /> +880 1700-000000</li>
            <li className="flex items-center gap-2"><FiMail className="shrink-0" /> support@greenbasket.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-brand-200">
        © {new Date().getFullYear()} GreenBasket. All rights reserved.
      </div>
    </footer>
  );
}