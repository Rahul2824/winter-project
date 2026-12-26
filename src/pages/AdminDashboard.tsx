import { useEffect, useState } from 'react';
import {
  Users, Package, Inbox, Hourglass, CheckCircle2, Trash2, PackageX,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { Spinner, Alert } from '../components/Feedback';
import { statsService, contactService } from '../services/statsService';
import { donationService } from '../services/donationService';
import { requestService } from '../services/requestService';
import { supabase } from '../lib/supabase';
import { resolveImageUrls } from '../services/storageService';
import { STATUS_STYLES } from '../lib/constants';
import type { AdminStats, ContactMessage, Donation, DonationRequest, Profile } from '../lib/types';

type Tab = 'overview' | 'users' | 'donations' | 'requests' | 'messages';

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const load = async () => {
    try {
      const [s, u, d, r, m] = await Promise.all([
        statsService.getAdminStats(),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        donationService.list({}),
        requestService.listAll(),
        contactService.listAll(),
      ]);
      setStats(s);
      setUsers((u.data ?? []) as Profile[]);
      setDonations(d);
      setRequests(r);
      setMessages(m);
      const map: Record<string, string> = {};
      for (const item of d) {
        if (item.images?.length) map[item.id] = resolveImageUrls(item.images.slice(0, 1))[0];
      }
      setUrls(map);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const removeDonation = async (d: Donation) => {
    if (!window.confirm(`Remove "${d.title}" permanently?`)) return;
    try {
      await donationService.remove(d.id);
      await load();
      setActionMsg('Listing removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove the listing.');
    }
  };

  const setUserRole = async (p: Profile, role: Profile['role']) => {
    try {
      await supabase.from('profiles').update({ role }).eq('id', p.id);
      await load();
      setActionMsg(`${p.email} is now a ${role}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the role.');
    }
  };

  if (loading || !stats) return <Spinner label="Loading admin data..." />;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: `Users (${users.length})` },
    { id: 'donations', label: `Donations (${donations.length})` },
    { id: 'requests', label: `Requests (${requests.length})` },
    { id: 'messages', label: `Messages (${messages.length})` },
  ];

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Monitor the community, manage users and keep listings appropriate." />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {error && <Alert kind="error">{error}</Alert>}
        {actionMsg && <Alert kind="success">{actionMsg}</Alert>}

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { icon: Users, label: 'Registered users', value: stats.totalUsers },
            { icon: Package, label: 'Total donations', value: stats.totalDonations },
            { icon: Inbox, label: 'Total requests', value: stats.totalRequests },
            { icon: Hourglass, label: 'Pending requests', value: stats.pendingRequests },
            { icon: CheckCircle2, label: 'Completed donations', value: stats.completedDonations },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-5">
              <s.icon className="h-5 w-5 text-sky-600" />
              <p className="heading-font mt-2 text-2xl font-semibold text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                tab === t.id ? 'bg-sky-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-sky-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
              <h3 className="heading-font font-semibold text-slate-800 mb-4">Community breakdown</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Donors</span><span className="font-semibold">{stats.totalDonors}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Receivers</span><span className="font-semibold">{stats.totalReceivers}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Admins</span><span className="font-semibold">{stats.totalUsers - stats.totalDonors - stats.totalReceivers}</span></div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
              <h3 className="heading-font font-semibold text-slate-800 mb-4">Latest requests</h3>
              <div className="space-y-3">
                {requests.slice(0, 5).map((r) => (
                  <div key={r.id} className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 truncate mr-2">{r.donations?.title ?? 'Deleted'} - {r.receiver_name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[r.status]}`}>{r.status}</span>
                  </div>
                ))}
                {requests.length === 0 && <p className="text-sm text-slate-400">No requests yet.</p>}
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-400">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">City</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((p) => (
                  <tr key={p.id} className="border-b border-slate-50 last:border-0">
                    <td className="px-5 py-3 font-medium text-slate-700">{p.full_name || '-'}</td>
                    <td className="px-5 py-3 text-slate-500">{p.email}</td>
                    <td className="px-5 py-3 text-slate-500">{p.city || '-'}</td>
                    <td className="px-5 py-3 text-slate-400">{new Date(p.created_at).toLocaleDateString()}</td>
                    <td className="px-5 py-3">
                      <select
                        value={p.role}
                        onChange={(e) => setUserRole(p, e.target.value as Profile['role'])}
                        className="text-xs border border-slate-200 rounded-lg px-2 py-1"
                        aria-label={`Role for ${p.email}`}
                      >
                        <option value="donor">donor</option>
                        <option value="receiver">receiver</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'donations' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {donations.map((d) => (
              <div key={d.id} className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-hidden">
                <div className="h-28 bg-gradient-to-br from-sky-100 to-slate-100 relative">
                  {urls[d.id] && <img src={urls[d.id]} alt={d.title} className="h-full w-full object-cover" />}
                  <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[d.status]}`}>{d.status}</span>
                </div>
                <div className="p-4">
                  <p className="font-medium text-slate-800 truncate">{d.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{d.category} - {d.city}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <select
                      value={d.status}
                      onChange={async (e) => {
                        try {
                          await donationService.update(d.id, { status: e.target.value });
                          await load();
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'Update failed.');
                        }
                      }}
                      className="text-xs border border-slate-200 rounded-lg px-2 py-1"
                      aria-label={`Status for ${d.title}`}
                    >
                      {['available', 'reserved', 'donated', 'removed'].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={() => removeDonation(d)} className="inline-flex items-center gap-1 text-sm text-rose-500 hover:text-rose-700">
                      <Trash2 className="h-4 w-4" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {donations.length === 0 && (
              <div className="col-span-full flex items-center gap-2 text-slate-400 justify-center py-12">
                <PackageX className="h-5 w-5" /> No donations yet.
              </div>
            )}
          </div>
        )}

        {tab === 'requests' && (
          <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-400">
                  <th className="px-5 py-3 font-medium">Donation</th>
                  <th className="px-5 py-3 font-medium">Receiver</th>
                  <th className="px-5 py-3 font-medium">Contact</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id} className="border-b border-slate-50 last:border-0">
                    <td className="px-5 py-3 font-medium text-slate-700">{r.donations?.title ?? 'Deleted'}</td>
                    <td className="px-5 py-3 text-slate-500">{r.receiver_name}</td>
                    <td className="px-5 py-3 text-slate-500">{r.receiver_contact}</td>
                    <td className="px-5 py-3 text-slate-400">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[r.status]}`}>{r.status}</span>
                    </td>
                  </tr>
                ))}
                {requests.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-400">No requests yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'messages' && (
          <div className="space-y-3">
            {messages.length === 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center text-slate-400">No contact messages yet.</div>
            )}
            {messages.map((m) => (
              <div key={m.id} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-slate-700">{m.subject || 'No subject'}</p>
                  <span className="text-xs text-slate-400">{new Date(m.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{m.name} - {m.email}</p>
                <p className="mt-2 text-sm text-slate-600">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
