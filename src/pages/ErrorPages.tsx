import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { FaLeaf } from 'react-icons/fa6';
import { useAuth, dashboardPath } from '../context/AuthContext';

function Shell({ code, title, message }: { code: string; title: string; message: string }) {
  const { user } = useAuth();
  return (
    <div className="grid min-h-screen place-items-center bg-cream dark:bg-neutral-950 px-4 text-center">
      <div>
        <span className="mx-auto mb-6 grid size-16 place-items-center rounded-2xl bg-brand-700 text-sun-400"><FaLeaf className="size-8" /></span>
        <p className="font-display text-7xl font-bold text-brand-700 dark:text-brand-200 sm:text-8xl">{code}</p>
        <h1 className="mt-4 text-3xl font-bold text-brand-900 dark:text-brand-100">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-stone-600 dark:text-neutral-400">{message}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">Back to Home</Link>
          {user && <Link to={dashboardPath(user.role)} className="btn-outline">Go to Dashboard</Link>}
        </div>
      </div>
    </div>
  );
}

export function NotFound() {
  return <Shell code="404" title="Page not found" message="Looks like this aisle doesn't exist. The page you're looking for may have been moved or removed." />;
}

/** Router errorElement: unexpected rendering / loading errors */
export function ErrorPage() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  return <Shell code="Oops" title="Something went wrong" message="An unexpected error occurred. Please refresh the page or head back to a safe place." />;
}