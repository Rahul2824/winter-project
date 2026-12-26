import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, PackageSearch, HandHeart, Gift, ArrowRight, Users, Package, Sparkles } from 'lucide-react';
import DonationCard from '../components/DonationCard';
import { donationService } from '../services/donationService';
import { statsHelpers } from '../services/statsService';
import { resolveImageUrl } from '../services/storageService';
import type { Donation } from '../lib/types';

const steps = [
  {
    icon: Gift,
    title: '1. Donate warmth',
    text: 'Donors list winter clothes, sweaters, jackets or blankets with photos, size and pickup location.',
  },
  {
    icon: PackageSearch,
    title: '2. Browse & request',
    text: 'People in need search donations by category, size and city, then send a request with their details.',
  },
  {
    icon: HandHeart,
    title: '3. Connect & pick up',
    text: 'Donors accept the request, coordinate pickup, and mark the donation complete once handed over.',
  },
];

export default function Home() {
  const [featured, setFeatured] = useState<Donation[]>([]);
  const [impact, setImpact] = useState({ donated: 0, available: 0, members: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [items, stats] = await Promise.all([
          donationService.list({ onlyAvailable: true, limit: 3 }),
          statsHelpers.getPublicImpact(),
        ]);
        setFeatured(items);
        setImpact(stats);
      } catch {
        // leave defaults; cards simply stay empty
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const snowflakes = Array.from({ length: 12 }, (_, i) => ({
    left: `${(i * 8.3 + 4) % 100}%`,
    delay: `${(i * 1.7) % 12}s`,
    duration: `${9 + (i % 5) * 2}s`,
    size: 10 + (i % 4) * 5,
  }));

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-sky-800 via-sky-600 to-sky-400 text-white">
        {snowflakes.map((s, i) => (
          <span
            key={i}
            className="snowflake"
            style={{ left: s.left, animationDelay: s.delay, animationDuration: s.duration, fontSize: s.size }}
          >
            ❄
          </span>
        ))}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="max-w-2xl animate-fade-up">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-sm backdrop-blur">
              <Sparkles className="h-4 w-4" /> Winter Easier / Festive Cheer
            </span>
            <h1 className="heading-font mt-4 text-4xl md:text-6xl font-semibold leading-tight">
              Share Warmth, Spread Happiness
            </h1>
            <p className="mt-4 text-lg text-sky-100 leading-relaxed">
              Winter Help Connect links generous donors of winter clothes, sweaters, jackets and
              blankets with neighbours who need them. Every item is warmth someone gets to keep.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-sky-700 font-semibold shadow hover:bg-sky-50 transition-all hover:-translate-y-0.5"
              >
                <HandHeart className="h-5 w-5" /> Donate Now
              </Link>
              <Link
                to="/donations"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-900/40 border border-white/30 text-white font-semibold backdrop-blur hover:bg-sky-900/60 transition-all hover:-translate-y-0.5"
              >
                <PackageSearch className="h-5 w-5" /> Request Clothes
              </Link>
            </div>
          </div>
        </div>
        <div className="relative h-8 bg-white rounded-t-[3rem] max-w-none" />
      </section>

      {/* Impact stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-2 pb-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Package, label: 'Items donated so far', value: impact.donated },
            { icon: Gift, label: 'Items available now', value: impact.available },
            { icon: Users, label: 'Community members', value: impact.members },
          ].map((s) => (
            <div key={s.label} className="card-lift bg-white rounded-2xl shadow-soft border border-slate-100 p-6 flex items-center gap-4">
              <span className="flex items-center justify-center h-12 w-12 rounded-xl bg-sky-50 text-sky-600">
                <s.icon className="h-6 w-6" />
              </span>
              <div>
                <p className="heading-font text-2xl font-semibold text-slate-800">{s.value}</p>
                <p className="text-sm text-slate-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="heading-font text-3xl font-semibold text-slate-800 text-center">How It Works</h2>
        <p className="mt-2 text-slate-500 text-center max-w-xl mx-auto">
          Three simple steps between a warm closet and a warm neighbour.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.title} className="card-lift bg-white rounded-2xl shadow-soft border border-slate-100 p-6 text-center">
              <span className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-sky-500 to-sky-700 text-white">
                <s.icon className="h-7 w-7" />
              </span>
              <h3 className="mt-4 heading-font font-semibold text-lg text-slate-800">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured donations */}
      <section className="bg-frost-50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="heading-font text-3xl font-semibold text-slate-800">Featured Donations</h2>
              <p className="mt-2 text-slate-500">Fresh winter items waiting for a new home.</p>
            </div>
            <Link to="/donations" className="hidden sm:inline-flex items-center gap-1 text-sky-700 font-medium hover:gap-2 transition-all">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-72 rounded-2xl bg-white border border-slate-100 animate-pulse" />
              ))}
            </div>
          ) : featured.length === 0 ? (
            <div className="mt-8 bg-white rounded-2xl border border-slate-100 p-10 text-center text-slate-500">
              No donations yet. Be the first to share warmth!
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {featured.map((d) => (
                <DonationCard
                  key={d.id}
                  donation={d}
                  imageUrl={d.images?.[0] ? resolveImageUrl(d.images[0]) : undefined}
                />
              ))}
            </div>
          )}
          <div className="mt-6 text-center sm:hidden">
            <Link to="/donations" className="inline-flex items-center gap-1 text-sky-700 font-medium">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-3xl bg-gradient-to-r from-sky-700 to-sky-500 text-white px-8 py-12 text-center relative overflow-hidden">
          <HeartHandshake className="mx-auto h-10 w-10 text-sky-200 animate-floaty" />
          <h2 className="heading-font mt-3 text-2xl md:text-3xl font-semibold">Ready to make winter easier?</h2>
          <p className="mt-2 text-sky-100 max-w-lg mx-auto">
            Join as a donor or a receiver in under a minute. Free, safe and community-powered.
          </p>
          <Link
            to="/register"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-sky-700 font-semibold hover:bg-sky-50 transition-all hover:-translate-y-0.5"
          >
            Join the community <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
