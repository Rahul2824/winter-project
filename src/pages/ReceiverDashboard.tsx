import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Inbox, CheckCircle2, Search } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { Spinner, Alert } from '../components/Feedback';
import DonationCard from '../components/DonationCard';
import { useAuth } from '../context/AuthContext';
import { donationService } from '../services/donationService';
import { requestService } from '../services/requestService';
import { resolveImageUrls } from '../services/storageService';
import { STATUS_STYLES } from '../lib/constants';
import type { Donation, DonationRequest } from '../lib/types';

export default function ReceiverDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [suggestions, setSuggestions] = useState<Donation[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const [mine, avail] = await Promise.all([
          requestService.listForReceiver(user.id),
          donationService.list({ onlyAvailable: true, limit: 4 }),
        ]);
        setRequests(mine);
        setSuggestions(avail);
        const map: Record<string, string> = {};
        for (const d of avail) {
          if (d.images?.length) map[d.id] = resolveImageUrls(d.images.slice(0, 1))[0];
        }
        setUrls(map);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load your dashboard.');
      } finally {
        setLoading(false);
      }
    })();
  }, [user?.id]);

  if (loading) return <Spinner label="Loading your dashboard..." />;

  const pending = requests.filter((r) => r.status === 'pending');
  const approved = requests.filter((r) => r.status === 'accepted' || r.status === 'completed');

  return (
    <div>
      <PageHeader title="Receiver Dashboard" subtitle="Track your requests and discover new warm items near you." />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {error && <Alert kind="error">{error}</Alert>}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Inbox, label: 'Pending requests', value: pending.length },
            { icon: CheckCircle2, label: 'Approved / completed', value: approved.length },
            { icon: Package, label: 'Total requests', value: requests.length },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-5">
              <s.icon className="h-5 w-5 text-sky-600" />
              <p className="heading-font mt-2 text-2xl font-semibold text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
          <Link to="/donations" className="bg-gradient-to-br from-sky-600 to-sky-400 text-white rounded-2xl p-5 flex flex-col justify-between card-lift">
            <Search className="h-5 w-5" />
            <div>
              <p className="heading-font font-semibold">Browse donations</p>
              <p className="text-xs text-sky-100">Find your fit</p>
            </div>
          </Link>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="heading-font text-xl font-semibold text-slate-800">Recent requests</h2>
            <Link to="/receiver/requests" className="text-sm text-sky-600 hover:underline">View all</Link>
          </div>
          {requests.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center">
              <p className="text-slate-600">You have not requested anything yet.</p>
              <Link to="/donations" className="mt-3 inline-block px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-medium hover:bg-sky-700 transition-colors">
                Browse available donations
              </Link>
            </div>
          ) : (
            <div className="space-y-3"> 
              {requests.slice(0, 3).map((r) => (
                <div key={r.id} className="bg-white  rounded-2xl shadow-soft border border-slate-100 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-800">{r.donations?.title ?? 'Donation removed'}</p>
                    <p className="text-xs text-slate-400">Requested {new Date(r.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[r.status]}`}>{r.status}</span>
                </div>
              ))}
            </div>
            
          )}
        </div>
 <div className="space-y-3"> 
              {requests.slice(0, 3).map((r) => (
                <div key={r.id} className="bg-white  rounded-2xl shadow-soft border border-slate-100 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-800">{r.donations?.title ?? 'Donation removed'}</p>
                    <p className="text-xs text-slate-400">Requested {new Date(r.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[r.status]}`}>{r.status}</span>
                </div>
              ))}
            </div>
        <div>
          <h2 className="heading-font text-xl font-semibold text-slate-800 mb-4">Available near you</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {suggestions.map((d) => (
              <DonationCard key={d.id} donation={d} imageUrl={urls[d.id]} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
