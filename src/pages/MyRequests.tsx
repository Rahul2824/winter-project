import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { XCircle, MapPin, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { Spinner, EmptyState, Alert } from '../components/Feedback';
import { useAuth } from '../context/AuthContext';
import { requestService } from '../services/requestService';
import { STATUS_STYLES } from '../lib/constants';
import type { DonationRequest } from '../lib/types';

export default function MyRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const load = async () => {
    if (!user) return;
    try {
      setRequests(await requestService.listForReceiver(user.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const cancel = async (r: DonationRequest) => {
    if (!window.confirm('Cancel this request?')) return;
    setActionMsg('');
    try {
      await requestService.updateStatus(r.id, 'cancelled');
      await load();
      setActionMsg('Request cancelled.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel the request.');
    }
  };

  if (loading) return <Spinner label="Loading your requests..." />;

  return (
    <div>
      <PageHeader title="My Requests" subtitle="Follow the status of every item you have requested." />
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
        {error && <Alert kind="error">{error}</Alert>}
        {actionMsg && <Alert kind="success">{actionMsg}</Alert>}
        {requests.length === 0 ? (
          <EmptyState
            title="No requests yet"
            subtitle="Browse available donations and send your first request."
            action={
              <Link to="/donations" className="inline-block px-5 py-2.5 rounded-xl bg-sky-600 text-white font-medium hover:bg-sky-700 transition-colors">
                Browse donations
              </Link>
            }
          />
        ) : (
          requests.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="heading-font font-semibold text-slate-800">
                      {r.donations ? (
                        <Link to={`/donations/${r.donation_id}`} className="hover:text-sky-700 transition-colors">{r.donations.title}</Link>
                      ) : 'Donation removed'}
                    </h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[r.status]}`}>{r.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Requested {new Date(r.created_at).toLocaleDateString()}
                    {r.responded_at && ` - Responded ${new Date(r.responded_at).toLocaleDateString()}`}
                  </p>
                  <div className="mt-2 text-sm text-slate-500 space-y-0.5">
                    <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {r.receiver_contact}</p>
                    <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {r.receiver_location}</p>
                  </div>
                  {r.message && <p className="mt-2 text-sm text-slate-600 bg-slate-50 rounded-lg p-3">"{r.message}"</p>}
                </div>
                {r.status === 'pending' && (
                  <button
                    onClick={() => cancel(r)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 text-rose-600 text-sm font-medium hover:bg-rose-50 transition-colors"
                  >
                    <XCircle className="h-4 w-4" /> Cancel request
                  </button>
                )}
                {r.status === 'accepted' && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-2 text-sm max-w-56">
                    Approved! The donor will contact you to arrange pickup.
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
