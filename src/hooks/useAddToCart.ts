import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';

/** Add-to-cart that respects login + role rules. */
export function useAddToCart() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  return (product: Product, qty = 1) => {
    if (!user) {
      toast('Please log in to add items to your cart');
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return false;
    }
    if (user.role !== 'customer') {
      toast.error('Only customer accounts can place orders');
      return false;
    }
    return addToCart(product, qty);
  };
}