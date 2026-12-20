import { Link } from 'react-router-dom';
import { Snowflake } from 'lucide-react';

interface Props {
  title: string;
  subtitle?: string;
}

export default function PageHeader({ title, subtitle }: Props) {
  return (
    <div className="bg-gradient-to-r from-sky-700 via-sky-600 to-sky-500 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center gap-2 text-sky-100 text-sm mb-2">
          <Snowflake className="h-4 w-4" />
          <Link to="/" className="hover:underline">Winter Help Connect</Link>
        </div>
        <h1 className="heading-font text-3xl font-semibold">{title}</h1>
        {subtitle && <p className="mt-2 text-sky-100 max-w-2xl">{subtitle}</p>}
      </div>
    </div>
  );
}
