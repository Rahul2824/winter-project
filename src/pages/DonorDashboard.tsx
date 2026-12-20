import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Package, Inbox, CheckCircle2, Trash2, Check, X, PackageCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { Spinner, EmptyState, Alert } from '../components/Feedback';
import { useAuth } from '../context/AuthContext';
import { donationService } from '../services/donationService';
import { requestService } from '../services/requestService';
import { resolveImageUrls } from '../services/storageService';
import { STATUS_STYLES } from '../lib/constants';
import type { Donation, DonationRequest } from '../lib/types';

export default function DonorDashboard() {
  const { user } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const load = async () => {
    if (!user) return;
    try {
      const [d, r] = await Promise.all([
        donationService.list({ donorId: user.id }),
        requestService.listForDonor(user.id),
      ]);
      setDonations(d);
      setRequests(r);
      const map: Record<string, string> = {};
      for (const item of d) {
        if (item.images?.length) map[item.id] = resolveImageUrls(item.images.slice(0, 1))[0];
      }
      setUrls(map);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const respond = async (req: DonationRequest, status: 'accepted' | 'rejected' | 'completed') => {
    setActionMsg('');
    try {
      await requestService.updateStatus(req.id, status);
      await load();
      setActionMsg(
        status === 'accepted' ? 'Request accepted - the item is now reserved.'
        : status === 'completed' ? 'Donation marked as completed. Thank you for sharing warmth!'
        : 'Request rejected.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the request.');
    }
  };

  const removeDonation = async (d: Donation) => {
    if (!window.confirm(`Delete "${d.title}"? This cannot be undone.`)) return;
    try {
      await donationService.remove(d.id);
      await load();
      setActionMsg('Donation deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the donation.');
    }
  };

  if (loading) return <Spinner label="Loading your dashboard..." />;

  const pending = requests.filter((r) => r.status === 'pending');
  const accepted = requests.filter((r) => r.status === 'accepted');

  return (
    <div>
      <PageHeader title="Donor Dashboard" subtitle="Manage your listings and respond to requests from the community." />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {error && <Alert kind="error">{error}</Alert>}
        {actionMsg && <Alert kind="success">{actionMsg}</Alert>}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Package, label: 'My donations', value: donations.length },
            { icon: Inbox, label: 'Pending requests', value: pending.length },
            { icon: PackageCheck, label: 'Active handoffs', value: accepted.length },
            { icon: CheckCircle2, label: 'Completed', value: requests.filter((r) => r.status === 'completed').length },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-5">
              <s.icon className="h-5 w-5 text-sky-600" />
              <p className="heading-font mt-2 text-2xl font-semibold text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Requests */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="heading-font text-xl font-semibold text-slate-800">Donation requests</h2>
            <span className="text-sm text-slate-400">{pending.length} awaiting your reply</span>
          </div>
          {requests.length === 0 ? (
            <EmptyState title="No requests yet" subtitle="When someone requests one of your items it will appear here." />
          ) : (
            <div className="space-y-3">
              {requests.map((r) => (
                <div key={r.id} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-slate-800">{r.donations?.title ?? 'Deleted donation'}</p>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[r.status]}`}>{r.status}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">From <span className="font-medium">{r.receiver_name}</span> - {r.receiver_contact}</p>
                      <p className="text-sm text-slate-400">{r.receiver_location}</p>
                      {r.message && <p className="mt-2 text-sm text-slate-600 bg-slate-50 rounded-lg p-3">"{r.message}"</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {r.status === 'pending' && (
                        <>
                          <button onClick={() => respond(r, 'accepted')} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors">
                            <Check className="h-4 w-4" /> Accept
                          </button>
                          <button onClick={() => respond(r, 'rejected')} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-rose-200 text-rose-600 text-sm font-medium hover:bg-rose-50 transition-colors">
                            <X className="h-4 w-4" /> Reject
                          </button>
                        </>
                      )}
                      {r.status === 'accepted' && (
                        <button onClick={() => respond(r, 'completed')} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-sky-600 text-white text-sm font-medium hover:bg-sky-700 transition-colors">
                          <PackageCheck className="h-4 w-4" /> Mark completed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My donations */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="heading-font text-xl font-semibold text-slate-800">My donations</h2>
            <Link to="/donor/add" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 text-white text-sm font-medium hover:bg-sky-700 transition-colors">
              <Plus className="h-4 w-4" /> Add donation
            </Link>
          </div>
          {donations.length === 0 ? (
            <EmptyState
              title="You have not listed anything yet"
              subtitle="Share your first winter item and keep someone warm this season."
              action={
                <Link to="/donor/add" className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-600 text-white font-medium hover:bg-sky-700 transition-colors">
                  <Plus className="h-4 w-4" /> Add your first donation
                </Link>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {donations.map((d) => (
                <div key={d.id} className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-hidden">
                  <div className="h-36 bg-gradient-to-br from-sky-100 to-slate-100 relative">
                    {urls[d.id] ? (
                      <img src={urls[d.id]} alt={d.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full flex items-center justify-center text-sky-300"><Package className="h-10 w-10" /></div>
                    )}
                    <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[d.status]}`}>{d.status}</span>
                  </div>
                  <div className="p-4">
                    <p className="font-medium text-slate-800 truncate">{d.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{d.category} - Size {d.size} - Qty {d.quantity}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <Link to={`/donations/${d.id}`} className="text-sm text-sky-600 hover:underline">View</Link>
                      <button onClick={() => removeDonation(d)} className="inline-flex items-center gap-1 text-sm text-rose-500 hover:text-rose-700 transition-colors">
                        <Trash2 className="h-4 w-4" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
