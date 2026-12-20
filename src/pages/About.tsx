import { Link } from 'react-router-dom';
import { Target, Eye, HeartHandshake, ShieldCheck, Users, Sparkles } from 'lucide-react';
import PageHeader from '../components/PageHeader';

const values = [
  { icon: HeartHandshake, title: 'Community first', text: 'Every listing is a neighbour helping a neighbour - no fees, no middlemen.' },
  { icon: ShieldCheck, title: 'Safe & verified', text: 'Account roles, moderation and clear pickup details keep everyone protected.' },
  { icon: Users, title: 'Open to everyone', text: 'Donors, receivers and admins all have tools designed for their needs.' },
];

export default function About() {
  return (
    <div>
      <PageHeader
        title="About Us"
        subtitle="Winter Help Connect was born during the Winter Easier / Festive Cheer hackathon with one goal: no one should face the cold without warm clothes."
      />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid gap-10 md:grid-cols-2 items-center">
        <div>
          <h2 className="heading-font text-2xl font-semibold text-slate-800">Our story</h2>
          <p className="mt-4 text-slate-600 leading-relaxed">
            Each winter, closets overflow with coats and blankets that go unused, while people in our
            cities shiver through the coldest months. Winter Help Connect closes that gap with a
            simple, friendly platform: donors list items in minutes, receivers find what fits, and the
            community handles the rest.
          </p>
          <p className="mt-4 text-slate-600 leading-relaxed">
            We believe giving should feel joyful, and asking for help should feel dignified. That is
            why the platform works like a marketplace of kindness - photos, sizes, locations and
            honest condition descriptions, all handled directly between people.
          </p>
          <Link
            to="/register"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 text-white font-medium hover:bg-sky-700 transition-colors"
          >
            <Sparkles className="h-4 w-4" /> Join us today
          </Link>
        </div>
        <div className="grid gap-4">
          <div className="card-lift bg-white rounded-2xl shadow-soft border border-slate-100 p-6 flex gap-4">
            <span className="flex items-center justify-center h-12 w-12 rounded-xl bg-sky-50 text-sky-600 shrink-0">
              <Target className="h-6 w-6" />
            </span>
            <div>
              <h3 className="heading-font font-semibold text-slate-800">Our mission</h3>
              <p className="mt-1 text-sm text-slate-500">Make winter easier by moving warm clothing from where it is spare to where it is needed - fast and with dignity.</p>
            </div>
          </div>
          <div className="card-lift bg-white rounded-2xl shadow-soft border border-slate-100 p-6 flex gap-4">
            <span className="flex items-center justify-center h-12 w-12 rounded-xl bg-sky-50 text-sky-600 shrink-0">
              <Eye className="h-6 w-6" />
            </span>
            <div>
              <h3 className="heading-font font-semibold text-slate-800">Our vision</h3>
              <p className="mt-1 text-sm text-slate-500">A city where no one faces winter without a coat, a sweater or a warm blanket.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-frost-50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="heading-font text-2xl font-semibold text-slate-800 text-center">What we stand for</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {values.map((v) => (
              <div key={v.title} className="card-lift bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
                <v.icon className="h-8 w-8 text-sky-600" />
                <h3 className="mt-3 heading-font font-semibold text-slate-800">{v.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
