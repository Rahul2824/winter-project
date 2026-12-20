import { Link } from 'react-router-dom';
import { Snowflake, Mail, Phone, MapPin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <span className="flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-br from-sky-500 to-sky-700 text-white">
              <Snowflake className="h-5 w-5" />
            </span>
            <span className="heading-font font-semibold text-lg text-white">Winter Help Connect</span>
          </div>
          <p className="text-sm leading-relaxed max-w-md text-slate-400">
            A community platform connecting winter clothing donors with people who need warmth.
            Share warmth, spread happiness.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/donations" className="hover:text-white transition-colors">Browse Donations</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Become a Donor</Link></li>
            <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-sky-400" /> hello@winterhelp.org</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-sky-400" /> +1 (555) 123-4567</li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-sky-400" /> 200 Warm Way, Suite 10</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500 flex items-center justify-center gap-1">
        Built with <Heart className="h-3 w-3 text-sky-400" /> for the Winter Easier / Festive Cheer hackathon
      </div>
    </footer>
  );
}
