import { useState } from 'react';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import Reveal from '../components/Reveal.jsx';
import { useSiteData } from '../context/SiteDataContext.jsx';
import { apiPost } from '../services/api.js';
import { useDocumentMeta } from '../hooks/useDocumentMeta.js';

const EMPTY = { name: '', email: '', message: '' };

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Please enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = 'Please enter a valid email address.';
  if (values.message.trim().length < 10) errors.message = 'Please write at least 10 characters.';
  return errors;
}

function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setStatus('sending');
    try {
      await apiPost('/contact', values);
      setStatus('sent');
      setValues(EMPTY);
    } catch {
      setStatus('error');
    }
  };

  const field = 'w-full bg-transparent border-b border-charcoal/30 py-3 text-charcoal placeholder:text-charcoal/40 focus:outline-none focus:border-gold';

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8" aria-label="Contact form">
      <div>
        <label htmlFor="name" className="eyebrow text-espresso/70 block mb-1">Name</label>
        <input id="name" name="name" value={values.name} onChange={onChange} className={field} autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />
        {errors.name && <p id="name-error" className="text-sm text-red-800 mt-2">{errors.name}</p>}
      </div>
      <div>
        <label htmlFor="email" className="eyebrow text-espresso/70 block mb-1">Email</label>
        <input id="email" name="email" type="email" value={values.email} onChange={onChange} className={field} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
        {errors.email && <p id="email-error" className="text-sm text-red-800 mt-2">{errors.email}</p>}
      </div>
      <div>
        <label htmlFor="message" className="eyebrow text-espresso/70 block mb-1">Message</label>
        <textarea id="message" name="message" rows={5} value={values.message} onChange={onChange} className={`${field} resize-y`} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'message-error' : undefined} />
        {errors.message && <p id="message-error" className="text-sm text-red-800 mt-2">{errors.message}</p>}
      </div>

      <div className="flex flex-col gap-4">
        <button type="submit" disabled={status === 'sending'} className="btn-primary self-start disabled:opacity-60">
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        {status === 'sent' && <p role="status" className="text-espresso">Thank you. Your message has been sent.</p>}
        {status === 'error' && <p role="alert" className="text-red-800">Your message could not be sent right now. Please try again later or contact us directly.</p>}
      </div>
    </form>
  );
}

export default function Contact() {
  useDocumentMeta('Contact', 'Contact BUNA COFFEE: location, opening hours, and a contact form.');
  const { contact, hours } = useSiteData();
  const hasHours = hours.some((d) => d.hours);
  const social = Object.entries(contact.social).filter(([, url]) => url);

  return (
    <>
      <section className="pt-40 pb-16 px-6 md:px-12 lg:px-20 bg-ivory">
        <div className="container-wide">
          <SectionHeading eyebrow="Contact" title="We would love to hear from you" />
        </div>
      </section>

      <section className="px-6 md:px-12 lg:px-20 pb-32 bg-ivory">
        <div className="container-wide grid gap-20 lg:grid-cols-12">
          <Reveal className="lg:col-span-5 flex flex-col gap-10">
            <div className="flex gap-4">
              <MapPin className="text-gold shrink-0 mt-1" size={20} aria-hidden="true" />
              <div>
                <p className="eyebrow mb-2">Address</p>
                <p className="text-charcoal/80">{contact.address || 'To be confirmed'}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Phone className="text-gold shrink-0 mt-1" size={20} aria-hidden="true" />
              <div>
                <p className="eyebrow mb-2">Telephone</p>
                <p className="text-charcoal/80">{contact.phone || 'To be confirmed'}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Mail className="text-gold shrink-0 mt-1" size={20} aria-hidden="true" />
              <div>
                <p className="eyebrow mb-2">Email</p>
                <p className="text-charcoal/80">{contact.email || 'To be confirmed'}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock className="text-gold shrink-0 mt-1" size={20} aria-hidden="true" />
              <div>
                <p className="eyebrow mb-2">Opening hours</p>
                {hasHours ? (
                  <ul className="text-charcoal/80 text-sm flex flex-col gap-1">
                    {hours.map((d) => <li key={d.day}>{d.day}: {d.hours || 'To be confirmed'}</li>)}
                  </ul>
                ) : (
                  <p className="text-charcoal/80">To be confirmed</p>
                )}
              </div>
            </div>
            {social.length > 0 && (
              <div className="flex gap-6 text-sm uppercase tracking-eyebrow">
                {social.map(([name, url]) => (
                  <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="hover:text-gold">{name}</a>
                ))}
              </div>
            )}
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-7">
            <ContactForm />
          </Reveal>
        </div>

        <div className="container-wide mt-20">
          <div className="aspect-[16/7] w-full bg-cream/50 flex items-center justify-center text-sm text-charcoal/60">
            {contact.mapsEmbedUrl ? (
              <iframe
                title="BUNA COFFEE location map"
                src={contact.mapsEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              'Map to be added once the address is confirmed.'
            )}
          </div>
        </div>
      </section>
    </>
  );
}
