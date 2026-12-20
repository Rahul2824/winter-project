import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Snowflake, UserPlus } from 'lucide-react';
import { Alert } from '../components/Feedback';
import { authservice } from '../services/authService';
import type { UserRole } from '../lib/types';

const dashboardFor: Record<string, string> = { donor: '/donor', receiver: '/receiver', admin: '/admin' };

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirm: '',
    role: 'receiver' as Exclude<UserRole, 'admin'>,
    city: '',
    phone: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim()) e.fullName = 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email address.';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters.';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
      e.password = 'Password must include letters and numbers.';
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const user = await authservice.signUp({
        email: form.email,
        password: form.password,
        fullName: form.fullName,
        role: form.role,
        city: form.city,
        phone: form.phone,
      });
      if (user) navigate(dashboardFor[form.role] ?? '/', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed. Please try again.';
      setServerError(
        msg.includes('already registered') || msg.includes('already exists')
          ? 'An account with this email already exists. Try signing in instead.'
          : msg
      );
    } finally {
      setLoading(false);
    }
  };

  const set = (name: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [name]: e.target.value });

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-frost-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <span className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-sky-500 to-sky-700 text-white shadow-soft">
            <Snowflake className="h-7 w-7" />
          </span>
          <h1 className="heading-font mt-4 text-2xl font-semibold text-slate-800">Create your account</h1>
          <p className="text-sm text-slate-500 mt-1">Join as a donor to give, or a receiver to request warmth.</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6 sm:p-8 space-y-4" noValidate>
          {serverError && <Alert kind="error">{serverError}</Alert>}

          <div className="grid grid-cols-2 gap-3">
            {(['receiver', 'donor'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setForm({ ...form, role: r })}
                className={`px-4 py-3 rounded-xl border-2 text-sm font-medium capitalize transition-all ${
                  form.role === r
                    ? 'border-sky-500 bg-sky-50 text-sky-700'
                    : 'border-slate-200 text-slate-500 hover:border-sky-200'
                }`}
              >
                I want to {r === 'donor' ? 'donate clothes' : 'request clothes'}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-slate-700 mb-1">Full name</label>
            <input id="fullName" className="input-field" placeholder="Jane Snow" value={form.fullName} onChange={set('fullName')} />
            {errors.fullName && <p className="mt-1 text-xs text-rose-600">{errors.fullName}</p>}
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input id="email" type="email" autoComplete="email" className="input-field" placeholder="you@example.com" value={form.email} onChange={set('email')} />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-slate-700 mb-1">City <span className="text-slate-400">(optional)</span></label>
              <input id="city" className="input-field" placeholder="Denver" value={form.city} onChange={set('city')} />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">Phone <span className="text-slate-400">(optional)</span></label>
              <input id="phone" className="input-field" placeholder="555-0100" value={form.phone} onChange={set('phone')} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input id="password" type="password" autoComplete="new-password" className="input-field" placeholder="8+ characters" value={form.password} onChange={set('password')} />
              {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
            </div>
            <div>
              <label htmlFor="confirm" className="block text-sm font-medium text-slate-700 mb-1">Confirm password</label>
              <input id="confirm" type="password" autoComplete="new-password" className="input-field" placeholder="Repeat password" value={form.confirm} onChange={set('confirm')} />
              {errors.confirm && <p className="mt-1 text-xs text-rose-600">{errors.confirm}</p>}
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-600 text-white font-medium hover:bg-sky-700 transition-colors disabled:opacity-60">
            <UserPlus className="h-4 w-4" /> {loading ? 'Creating account...' : 'Create account'}
          </button>
          <p className="text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-sky-600 font-medium hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
