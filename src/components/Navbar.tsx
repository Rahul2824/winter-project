import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Snowflake, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const publicLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/donations', label: 'Browse Donations' },
  { to: '/contact', label: 'Contact' },
];

const dashboardLink: Record<string, string> = {
  donor: '/donor',
  receiver: '/receiver',
  admin: '/admin',
};

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    setOpen(false);
    navigate('/');
  };

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'text-sky-700 bg-sky-100' : 'text-slate-600 hover:text-sky-700 hover:bg-sky-50'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-br from-sky-500 to-sky-700 text-white">
            <Snowflake className="h-5 w-5" />
          </span>
          <span className="heading-font font-semibold text-lg text-slate-800">
            Winter Help <span className="text-sky-600">Connect</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {publicLinks.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkCls}>
              {l.label}
            </NavLink>
          ))}
          {user && profile && (
            <NavLink to={dashboardLink[profile.role] ?? '/'} className={linkCls}>
              <span className="flex items-center gap-1.5">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </span>
            </NavLink>
          )}
          {user ? (
            <button
              onClick={handleSignOut}
              className="ml-2 flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 transition-colors"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          ) : (
            <div className="ml-2 flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium text-sky-700 hover:bg-sky-50 transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 transition-colors"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        <button
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-sky-50"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
          {publicLinks.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkCls} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          {user && profile && (
            <NavLink to={dashboardLink[profile.role] ?? '/'} className={linkCls} onClick={() => setOpen(false)}>
              Dashboard
            </NavLink>
          )}
          {user ? (
            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-sky-600 hover:bg-sky-700"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" className="flex-1 text-center px-4 py-2 rounded-lg text-sm font-medium text-sky-700 border border-sky-200" onClick={() => setOpen(false)}>
                Log in
              </Link>
              <Link to="/register" className="flex-1 text-center px-4 py-2 rounded-lg text-sm font-medium text-white bg-sky-600" onClick={() => setOpen(false)}>
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
