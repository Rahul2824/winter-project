import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Package, Ruler, BadgeCheck, User, Phone, Mail, CalendarDays, HandHeart,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { Spinner, Alert } from '../components/Feedback';
import { donationService } from '../services/donationService';
import { requestService } from '../services/requestService';
import { resolveImageUrls } from '../services/storageService';
import { useAuth } from '../context/AuthContext';
import { STATUS_STYLES } from '../lib/constants';
import type { Donation } from '../lib/types';

export default function DonationDetails() {
  const { id } = useParams<{ id: string }>();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [donation, setDonation] = useState<Donation | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [activeImg, setActiveImg] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ message: '', contact: '', location: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    (async () => {
      if (!id) return setNotFound(true);
      try {
        const d = await donationService.get(id);
        if (!d) return setNotFound(true);
        setDonation(d);
        if (d.images?.length) setImages(resolveImageUrls(d.images));
        if (user) {
          const existing = await requestService.listForReceiver(user.id).catch(() => []);
          setRequested(
            existing.some((r) => r.donation_id === d.id && r.receiver_id === user.id && r.status === 'pending')
          );
        }
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, user]);

  if (loading) return <Spinner label="Loading donation..." />;
  if (notFound || !donation) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="heading-font text-xl font-semibold text-slate-700">Donation not found</p>
        <p className="mt-2 text-slate-500">It may have been removed or already donated.</p>
        <Link to="/donations" className="mt-6 inline-flex items-center gap-2 text-sky-600 font-medium hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to donations
        </Link>
      </div>
    );
  }

  const donor = donation.profiles;
  const isDonor = user?.id === donation.donor_id;
  const canRequest =
    !!user && !!profile && profile.role === 'receiver' && donation.status === 'available' && !isDonor;

  const submitRequest = async () => {
    setFormError('');
    if (form.message.trim().length < 10) return setFormError('Please write a short message (at least 10 characters).');
    if (!form.contact.trim()) return setFormError('Please add a contact so the donor can reach you.');
    if (!form.location.trim()) return setFormError('Please add your location for pickup planning.');
    setSubmitting(true);
    try {
      await requestService.create({
        donationId: donation.id,
        donorId: donation.donor_id,
        message: form.message.trim(),
        receiverName: profile?.full_name || 'Anonymous',
        receiverContact: form.contact.trim(),
        receiverLocation: form.location.trim(),
      });
      setRequested(true);
      setShowModal(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not send request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader title={donation.title} subtitle={`${donation.category} - Size ${donation.size} - ${donation.city || donation.pickup_location}`} />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link to="/donations" className="inline-flex items-center gap-1 text-sm text-sky-600 hover:underline mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to donations
        </Link>
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Gallery */}
          <div>
            <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-sky-100 to-slate-100 border border-slate-100 shadow-soft">
              {images.length > 0 ? (
                <img src={images[activeImg]} alt={donation.title} className="h-80 w-full object-cover" />
              ) : (
                <div className="h-80 w-full flex items-center justify-center text-sky-300">
                  <Package className="h-16 w-16" />
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {images.map((url, i) => (
                  <button
                    key={url}
                    onClick={() => setActiveImg(i)}
                    className={`rounded-lg overflow-hidden border-2 transition-all ${i === activeImg ? 'border-sky-500' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  >
                    <img src={url} alt={`Photo ${i + 1}`} className="h-20 w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${STATUS_STYLES[donation.status]}`}>
                {donation.status}
              </span>
              <span className="text-sm text-slate-400 flex items-center gap-1">
                <CalendarDays className="h-4 w-4" /> Listed {new Date(donation.created_at).toLocaleDateString()}
              </span>
            </div>

            <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6 grid grid-cols-2 gap-4 text-sm">
              {[
                { icon: Package, label: 'Category', value: donation.category },
                { icon: Ruler, label: 'Size', value: donation.size },
                { icon: BadgeCheck, label: 'Condition', value: donation.condition },
                { icon: Package, label: 'Quantity', value: String(donation.quantity) },
              ].map((f) => (
                <div key={f.label} className="flex items-start gap-2.5">
                  <f.icon className="h-4 w-4 text-sky-600 mt-0.5" />
                  <div>
                    <p className="text-slate-400 text-xs">{f.label}</p>
                    <p className="font-medium text-slate-700">{f.value}</p>
                  </div>
                </div>
              ))}
              <div className="col-span-2 flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-sky-600 mt-0.5" />
                <div>
                  <p className="text-slate-400 text-xs">Pickup location</p>
                  <p className="font-medium text-slate-700">{donation.pickup_location || donation.city}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
              <h3 className="heading-font font-semibold text-slate-800 mb-2">Description</h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {donation.description || 'No description provided.'}
              </p>
            </div>

            {donor && (
              <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
                <h3 className="heading-font font-semibold text-slate-800 mb-3">Donated by</h3>
                <div className="flex items-center gap-3">
                  <span className="flex items-center justify-center h-11 w-11 rounded-full bg-sky-100 text-sky-700 font-semibold">
                    {donor.full_name?.[0]?.toUpperCase() || 'D'}
                  </span>
                  <div className="text-sm">
                    <p className="font-medium text-slate-700 flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> {donor.full_name || 'Anonymous donor'}</p>
                    <p className="text-slate-400 flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {donor.email}</p>
                    {donor.phone && <p className="text-slate-400 flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {donor.phone}</p>}
                  </div>
                </div>
              </div>
            )}

            {donation.status === 'available' && isDonor && (
              <div className="bg-sky-50 border border-sky-100 text-sky-800 rounded-2xl p-4 text-sm">
                This is your listing - manage incoming requests from your donor dashboard.
              </div>
            )}
            {canRequest && !requested && (
              <button
                onClick={() => setShowModal(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700 transition-colors"
              >
                <HandHeart className="h-5 w-5" /> Request this item
              </button>
            )}
            {requested && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl p-4 text-sm text-center">
                Your request is pending - track it under My Requests.
              </div>
            )}
            {!user && donation.status === 'available' && (
              <button
                onClick={() => navigate('/login', { state: { from: `/donations/${donation.id}` } })}
                className="w-full px-6 py-3.5 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700 transition-colors"
              >
                Sign in to request this item
              </button>
            )}
            {donation.status !== 'available' && !isDonor && (
              <div className="bg-amber-50 border border-amber-200 text-amber-700 rounded-2xl p-4 text-sm text-center">
                This item is no longer available.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Request modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4 animate-fade-up">
            <h3 className="heading-font text-lg font-semibold text-slate-800">Request "{donation.title}"</h3>
            {formError && <Alert kind="error">{formError}</Alert>}
            <div>
              <label htmlFor="req-msg" className="block text-sm font-medium text-slate-700 mb-1">Message to the donor</label>
              <textarea id="req-msg" rows={3} className="input-field resize-y" placeholder="Tell them briefly why you need this and when you can pick up." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            <div>
              <label htmlFor="req-contact" className="block text-sm font-medium text-slate-700 mb-1">Your contact (phone or email)</label>
              <input id="req-contact" className="input-field" placeholder="555-0100 or you@example.com" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
            </div>
            <div>
              <label htmlFor="req-loc" className="block text-sm font-medium text-slate-700 mb-1">Your location</label>
              <input id="req-loc" className="input-field" placeholder="Neighborhood or address hint" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="flex gap-3 pt-1">
              <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button onClick={submitRequest} disabled={submitting} className="flex-1 px-4 py-2.5 rounded-xl bg-sky-600 text-white font-medium hover:bg-sky-700 transition-colors disabled:opacity-60">
                {submitting ? 'Sending...' : 'Send request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
