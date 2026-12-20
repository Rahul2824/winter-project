import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import DonationCard from '../components/DonationCard';
import { Spinner, EmptyState, Alert } from '../components/Feedback';
import { donationService } from '../services/donationService';
import { resolveImageUrls } from '../services/storageService';
import { CATEGORIES, SIZES } from '../lib/constants';
import type { Donation } from '../lib/types';

export default function Donations() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [size, setSize] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      (async () => {
        setLoading(true);
        setError('');
        try {
          const items = await donationService.list({
            onlyAvailable: true,
            search: search.trim() || undefined,
            category: category || undefined,
            size: size || undefined,
            city: city.trim() || undefined,
          });
          setDonations(items);
          const map: Record<string, string> = {};
          for (const d of items) {
            if (d.images?.length) {
              const [first] = resolveImageUrls(d.images.slice(0, 1));
              map[d.id] = first;
            }
          }
          setUrls(map);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Could not load donations.');
        } finally {
          setLoading(false);
        }
      })();
    }, 300);
    return () => clearTimeout(t);
  }, [search, category, size, city]);

  return (
    <div>
      <PageHeader title="Available Donations" subtitle="Browse warm clothing shared by the community. Filter by what fits and where you are." />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-4 sm:p-5 mb-8">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-3">
            <SlidersHorizontal className="h-4 w-4 text-sky-600" /> Search & filters
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                className="input-field pl-9"
                placeholder="Search items..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search donations"
              />
            </div>
            <select className="input-field" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="input-field" value={size} onChange={(e) => setSize(e.target.value)} aria-label="Filter by size">
              <option value="">Any size</option>
              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input
              className="input-field"
              placeholder="Filter by city..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Filter by city"
            />
          </div>
        </div>

        {error && <Alert kind="error">{error}</Alert>}
        {loading ? (
          <Spinner label="Finding warm items..." />
        ) : donations.length === 0 ? (
          <EmptyState
            title="No donations match your filters"
            subtitle="Try widening your search - new items are added by donors every day."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {donations.map((d) => (
              <DonationCard key={d.id} donation={d} imageUrl={urls[d.id]} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
