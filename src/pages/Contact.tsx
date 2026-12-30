import { useState, type FormEvent } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { Alert } from '../components/Feedback';
import { contactService } from '../services/statsService';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Please tell us your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email address.';
    if (form.message.trim().length < 10) e.message = 'Message should be at least 10 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setStatus('sending');
    try {
      await contactService.send(form);
      setStatus('sent');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  const field = (name: keyof typeof form) => ({
    value: form[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [name]: e.target.value }),
  });

  return (
    <div>
      <PageHeader title="Contact Us" subtitle="Questions, partnership ideas or feedback - we would love to hear from you." />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-4">
          {[
            { icon: Mail, title: 'Email', text: 'hello@winterhelp.org' },
            { icon: Phone, title: 'Phone', text: '+1 (555) 123-4567' },
            { icon: MapPin, title: 'Office', text: '200 Warm Way, Suite 10' },
          ].map((c) => (
            <div key={c.title} className="flex items-center gap-4 bg-white rounded-2xl shadow-soft border border-slate-100 p-5">
              <span className="flex items-center justify-center h-11 w-11 rounded-xl bg-sky-50 text-sky-600">
                <c.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-medium text-slate-800">{c.title}</p>
                <p className="text-sm text-slate-500">{c.text}</p>
              </div>
            </div>
          ))}
          <div className="bg-gradient-to-br from-sky-600 to-sky-400 text-white rounded-2xl p-6">
            <p className="heading-font font-semibold">Response time</p>
            <p className="mt-1 text-sm text-sky-100">We usually reply within one business day. For urgent winter emergencies, please contact your local shelter first.</p>
          </div>
          <div className="bg-gradient-to-br from-sky-600 to-sky-400 text-white rounded-2xl p-6">
            <p className="heading-font font-semibold">Response time</p>
            <p className="mt-1 text-sm text-sky-100">We usually reply within one business day. For urgent winter emergencies, please contact your local shelter first.</p>
          </div>
          <div className="bg-gradient-to-br from-sky-600 to-sky-400 text-white rounded-2xl p-6">
            <p className="heading-font font-semibold">Response time</p>
            <p className="mt-1 text-sm text-sky-100">We usually reply within one business day. For urgent winter emergencies, please contact your local shelter first.</p>
          </div>
        </div>
          
        <div className="lg:col-span-3">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6 sm:p-8 space-y-4" noValidate>
            {status === 'sent' && <Alert kind="success">Thank you! Your message has been sent. We will get back to you soon.</Alert>}
            {status === 'error' && <Alert kind="error">{errorMsg}</Alert>}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">Your name</label>
                <input id="name" className="input-field" placeholder="Jane Snow" {...field('name')} />
                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input id="email" type="email" className="input-field" placeholder="jane@example.com" {...field('email')} />
                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
              </div>
            </div>
            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-slate-700 mb-1">Subject <span className="text-slate-400">(optional)</span></label>
              <input id="subject" className="input-field" placeholder="Partnership, feedback..." {...field('subject')} />
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-slate-700 mb-1">Message</label>
              <textarea id="message" rows={5} className="input-field resize-y" placeholder="How can we help?" {...field('message')} />
              {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message}</p>}
            </div>
            <button
              type="submit"
              disabled={status === 'sending'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-600 text-white font-medium hover:bg-sky-700 transition-colors disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {status === 'sending' ? 'Sending...' : 'Send message'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
