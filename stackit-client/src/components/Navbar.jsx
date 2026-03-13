import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { NotificationBell } from './NotificationBell';

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between">
          <Link
            to="/"
            className="text-xl font-bold text-slate-800 hover:text-stackit-primary transition-colors"
          >
            StackIt
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            >
              Home
            </Link>
            {user ? (
              <>
                <Link
                  to="/ask"
                  className="px-3 py-2 text-sm font-medium text-white bg-stackit-primary hover:bg-sky-600 rounded-lg transition-colors"
                >
                  Ask Question
                </Link>
                <NotificationBell />
                <span className="text-sm text-slate-600 px-2">
                  {user.username}
                </span>
                <button
                  onClick={logout}
                  className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-2 text-sm font-medium text-white bg-stackit-primary hover:bg-sky-600 rounded-lg transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
