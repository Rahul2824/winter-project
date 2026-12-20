import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { Alert } from '../components/Feedback';
import { authservice } from '../services/authService';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Please enter a valid email address.');
    setLoading(true);
    try {
      await authservice.resetPassword(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-frost-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <span className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-sky-500 to-sky-700 text-white shadow-soft">
            <KeyRound className="h-7 w-7" />
          </span>
          <h1 className="heading-font mt-4 text-2xl font-semibold text-slate-800">Forgot password</h1>
          <p className="text-sm text-slate-500 mt-1">Enter your email and we will send you a reset link.</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6 sm:p-8 space-y-4" noValidate>
          {sent && (
            <Alert kind="success">
              If an account exists for {email}, a password reset link is on its way. Check your inbox.
            </Alert>
          )}
          {error && <Alert kind="error">{error}</Alert>}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input id="email" type="email" className="input-field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button type="submit" disabled={loading || sent} className="w-full px-6 py-3 rounded-xl bg-sky-600 text-white font-medium hover:bg-sky-700 transition-colors disabled:opacity-60">
            {loading ? 'Sending...' : sent ? 'Link sent' : 'Send reset link'}
          </button>
          <p className="text-center text-sm text-slate-500">
            <Link to="/login" className="text-sky-600 font-medium hover:underline">Back to sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
