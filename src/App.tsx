import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import { PageLoader } from './components/ui';
import { router } from './router';

export default function App() {
  const { loading } = useAuth();
  // Initial loading screen while a saved session is restored (prevents login-redirect flashes on reload)
  if (loading) return <PageLoader />;
  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-right" toastOptions={{ duration: 3500, style: { borderRadius: '12px', fontSize: '14px' } }} />
    </>
  );
}