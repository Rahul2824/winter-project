import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Snowflake, LogIn } from 'lucide-react';
import { Alert } from '../components/Feedback';
import { authservice } from '../services/authService';

const dashboardFor: Record<string, string> = { donor: '/donor', receiver: '/receiver', admin: '/admin' };

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Please enter a valid email address.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      const data = await authservice.signIn(email, password);
      if (data.user) {
        const profile = await authservice.getProfile(data.user.id);
        const from = (location.state as { from?: string } | null)?.from;
        navigate(from ?? dashboardFor[profile?.role ?? 'receiver'] ?? '/', { replace: true });
      }
    } catch (err) {
      setError(
        err instanceof Error && err.message.includes('Invalid login')
          ? 'Incorrect email or password. Please try again.'
          : err instanceof Error ? err.message : 'Unable to sign in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-frost-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <span className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-sky-500 to-sky-700 text-white shadow-soft">
            <Snowflake className="h-7 w-7" />
          </span>
          <h1 className="heading-font mt-4 text-2xl font-semibold text-slate-800">Welcome back</h1>
          <p className="text-sm text-slate-500 mt-1">Sign in to share or request winter warmth.</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6 sm:p-8 space-y-4" noValidate>
          {error && <Alert kind="error">{error}</Alert>}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input id="email" type="email" autoComplete="email" className="input-field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input id="password" type="password" autoComplete="current-password" className="input-field" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm text-sky-600 hover:underline">Forgot password?</Link>
          </div>
          <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-600 text-white font-medium hover:bg-sky-700 transition-colors disabled:opacity-60">
            <LogIn className="h-4 w-4" /> {loading ? 'Signing in...' : 'Sign in'}
          </button>
          <p className="text-center text-sm text-slate-500">
            New here?{' '}
            <Link to="/register" className="text-sky-600 font-medium hover:underline">Create an account</Link>
          </p>
        </form>
        <div className="mt-4 text-center text-xs text-slate-400">
          Demo accounts: donor@winterhelp.org / DonorPass123! · receiver@winterhelp.org / ReceiverPass123!
        </div>
      </div>
    </div>
  );
}
