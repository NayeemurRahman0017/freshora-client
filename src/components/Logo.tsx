import { Link } from 'react-router-dom';
import { FaLeaf } from 'react-icons/fa6';

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="GreenBasket home">
      <span className="grid size-10 place-items-center rounded-xl bg-brand-700 text-sun-400 shadow-sm">
        <FaLeaf className="size-5" />
      </span>
      <span className={`font-display text-2xl font-bold tracking-tight ${light ? 'text-white' : 'text-brand-900'}`}>
        Green<span className="text-brand-600">Basket</span>
      </span>
    </Link>
  );
}