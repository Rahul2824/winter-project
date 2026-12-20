import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { Alert } from '../components/Feedback';
import ImageUploader from '../components/ImageUploader';
import { useAuth } from '../context/AuthContext';
import { donationService } from '../services/donationService';
import { uploadDonationImages } from '../services/storageService';
import { CATEGORIES, SIZES, CONDITIONS } from '../lib/constants';
import type { NewDonationInput } from '../lib/types';

const empty: NewDonationInput = {
  title: '', description: '', category: '', size: 'M', condition: 'Good',
  quantity: 1, pickup_location: '', city: '', images: [],
};

export default function AddDonation() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<NewDonationInput>(empty);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.title.trim().length < 3) e.title = 'Title must be at least 3 characters.';
    if (!form.category) e.category = 'Please choose a category.';
    if (form.quantity < 1) e.quantity = 'Quantity must be at least 1.';
    if (!form.pickup_location.trim()) e.pickup_location = 'Please enter a pickup location.';
    if (!form.city.trim()) e.city = 'Please enter a city.';
    if (form.description.trim().length < 10) e.description = 'Please describe the item (at least 10 characters).';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      let imagePaths: string[] = [];
      if (files.length && user) {
        imagePaths = await uploadDonationImages(files, user.id);
      }
      await donationService.create({ ...form, images: imagePaths });
      navigate('/donor');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Could not save the donation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const set = (name: keyof NewDonationInput, value: string | number) =>
    setForm({ ...form, [name]: value });

  return (
    <div>
      <PageHeader title="Add Donation" subtitle="List a winter item with photos and pickup details. It takes about two minutes." />
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link to="/donor" className="inline-flex items-center gap-1 text-sm text-sky-600 hover:underline mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to dashboard
        </Link>
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6 sm:p-8 space-y-5" noValidate>
          {serverError && <Alert kind="error">{serverError}</Alert>}

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">Item name</label>
            <input id="title" className="input-field" placeholder="e.g. Winter parka, wool blanket" value={form.title} onChange={(e) => set('title', e.target.value)} />
            {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select id="category" className="input-field" value={form.category} onChange={(e) => set('category', e.target.value)}>
                <option value="">Choose...</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p className="mt-1 text-xs text-rose-600">{errors.category}</p>}
            </div>
            <div>
              <label htmlFor="size" className="block text-sm font-medium text-slate-700 mb-1">Size</label>
              <select id="size" className="input-field" value={form.size} onChange={(e) => set('size', e.target.value)}>
                {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="condition" className="block text-sm font-medium text-slate-700 mb-1">Condition</label>
              <select id="condition" className="input-field" value={form.condition} onChange={(e) => set('condition', e.target.value)}>
                {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
              <input id="quantity" type="number" min={1} className="input-field" value={form.quantity} onChange={(e) => set('quantity', parseInt(e.target.value, 10) || 1)} />
              {errors.quantity && <p className="mt-1 text-xs text-rose-600">{errors.quantity}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pickup" className="block text-sm font-medium text-slate-700 mb-1">Pickup location</label>
              <input id="pickup" className="input-field" placeholder="e.g. 45 Oak Ave, near Central Station" value={form.pickup_location} onChange={(e) => set('pickup_location', e.target.value)} />
              {errors.pickup_location && <p className="mt-1 text-xs text-rose-600">{errors.pickup_location}</p>}
            </div>
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-slate-700 mb-1">City</label>
              <input id="city" className="input-field" placeholder="e.g. Denver" value={form.city} onChange={(e) => set('city', e.target.value)} />
              {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea id="description" rows={4} className="input-field resize-y" placeholder="Condition details, material, when it can be picked up..." value={form.description} onChange={(e) => set('description', e.target.value)} />
            {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Photos <span className="text-slate-400">(up to 4)</span></label>
            <ImageUploader files={files} onChange={setFiles} max={4} />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-600 text-white font-medium hover:bg-sky-700 transition-colors disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> {submitting ? 'Publishing...' : 'Publish donation'}
          </button>
        </form>
      </section>
    </div>
  );
}
