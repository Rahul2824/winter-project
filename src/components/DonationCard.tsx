import { Link } from 'react-router-dom';
import { MapPin, Package, Ruler } from 'lucide-react';
import type { Donation } from '../lib/types';
import { STATUS_STYLES } from '../lib/constants';

interface Props {
  donation: Donation;
  imageUrl?: string;
  showStatus?: boolean;
}

export default function DonationCard({ donation, imageUrl, showStatus = true }: Props) {
  return (
    <Link
      to={`/donations/${donation.id}`}
      className="card-lift block bg-white rounded-2xl overflow-hidden shadow-soft border border-slate-100"
    >
      <div className="h-44 bg-gradient-to-br from-sky-100 to-slate-100 relative">
        {imageUrl ? (
          <img src={imageUrl} alt={donation.title} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-sky-300">
            <Package className="h-12 w-12" />
          </div>
        )}
        {showStatus && (
          <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[donation.status] ?? 'bg-slate-100 text-slate-600'}`}>
            {donation.status}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="heading-font font-semibold text-slate-800 truncate">{donation.title}</h3>
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-sky-50 text-sky-700">
            <Package className="h-3 w-3" /> {donation.category}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 text-slate-600">
            <Ruler className="h-3 w-3" /> Size {donation.size}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 text-slate-600">
            Qty {donation.quantity}
          </span>
        </div>
        <p className="mt-3 text-sm text-slate-500 flex items-center gap-1.5 truncate">
          <MapPin className="h-4 w-4 text-sky-500 shrink-0" /> {donation.city || donation.pickup_location}
        </p>
      </div>
    </Link>
  );
}
