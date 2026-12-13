import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  Twitter,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { GlowButton } from '../components/buttons/GlowButton';
import { contactService } from '../services/contactService';

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const FAQS = [
  {
    q: 'How do I receive my ticket after booking?',
    a: 'Immediately after confirming your booking, your unique digital QR pass is displayed on the confirmation page and saved inside My Bookings.',
  },
  {
    q: 'Can I verify my ticket at the venue without printing?',
    a: 'Yes! Simply show the QR code on your smartphone screen at the entrance gate for instant scanning.',
  },
  {
    q: 'How can organizers list events on ENGLORAY?',
    a: 'Reach out using the contact form with your event details and our onboarding team will grant you organizer dashboard access.',
  },
  {
    q: 'What is your refund or cancellation policy?',
    a: 'Cancellation windows vary by event organizer. You can check the specific terms on the event details page or contact our 24/7 support team.',
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '', // honeypot anti-spam field
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitted(false);

    // Silent drop if honeypot is filled by a bot
    if (form.website.trim()) {
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '', website: '' });
      return;
    }

    const name = form.name.trim();
    const email = form.email.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (name.length < 2 || name.length > 120) {
      setError('Please enter your name (2–120 characters).');
      return;
    }
    if (!EMAIL_REGEX.test(email) || email.length > 254) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.length > 200) {
      setError('Subject must be 200 characters or fewer.');
      return;
    }
    if (message.length < 10 || message.length > 3000) {
      setError('Please enter a message between 10 and 3000 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await contactService.submitMessage({ name, email, subject, message });
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '', website: '' });
    } catch (err) {
      setError(err?.message || 'Could not send your message right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <section className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3B82F6]">
            24/7 Support
          </span>
          <h1 className="mt-2 font-heading text-4xl font-bold text-main sm:text-5xl">
            Get in <span className="text-neon-gradient">Touch</span>
          </h1>
          <p className="mt-2 text-sm text-secondary sm:text-base">
            We&apos;d love to hear from you — reach out for bookings,
            partnerships, or support.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-glow bg-surface p-6 shadow-xl sm:p-8 lg:col-span-2"
          >
            <h2 className="font-heading text-xl font-bold text-main">
              Send Us a Message
            </h2>

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-400">
                {error}
              </div>
            )}
            {submitted && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Message received! Our ENGLORAY support team will get back to
                  you shortly.
                </span>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-secondary">
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-subtle bg-main px-4 py-3 text-sm text-main placeholder:text-muted focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-secondary">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-subtle bg-main px-4 py-3 text-sm text-main placeholder:text-muted focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-secondary">
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Ticket inquiry, partnership, feedback..."
                className="w-full rounded-xl border border-subtle bg-main px-4 py-3 text-sm text-main placeholder:text-muted focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-secondary">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="How can we help you?"
                className="w-full rounded-xl border border-subtle bg-main px-4 py-3 text-sm text-main placeholder:text-muted focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            {/* Hidden honeypot field (never shown to human visitors) */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="hidden"
            />

            <GlowButton
              type="submit"
              disabled={submitting}
              icon={submitting ? Loader2 : Send}
              className="mt-6"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </GlowButton>
          </form>

          {/* Contact Info */}
          <div className="card-neon flex flex-col justify-between rounded-2xl p-6 sm:p-8">
            <div>
              <h2 className="font-heading text-xl font-bold text-main">
                Contact Info
              </h2>
              <div className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3B82F6]/12 text-[#A855F7]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs text-muted">Phone</p>
                    <p className="font-medium text-main">+91 6381759909</p>
                    <p className="font-medium text-main">+91 6369945920</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3B82F6]/12 text-[#A855F7]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs text-muted">Email</p>
                    <p className="font-medium text-main">engloray@gmail.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3B82F6]/12 text-[#A855F7]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs text-muted">Location</p>
                    <p className="font-medium text-main">
                      Madurai, Tamil Nadu
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-subtle pt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Follow Us
              </p>
              <div className="mt-3 flex gap-3">
                {[Instagram, Twitter, Linkedin].map((Icon, idx) => (
                  <a
                    key={idx}
                    href="#social"
                    onClick={(e) => e.preventDefault()}
                    aria-label="Social link"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-subtle bg-main text-secondary transition-colors hover:border-[#3B82F6] hover:text-[#A855F7]"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="mt-20">
          <h2 className="mb-8 text-center font-heading text-3xl font-bold text-main">
            Frequently Asked <span className="text-neon-gradient">Questions</span>
          </h2>
          <div className="mx-auto max-w-3xl space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="card-neon overflow-hidden rounded-2xl"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left font-heading text-sm font-bold text-main sm:text-base cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#3B82F6] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="border-t border-subtle px-6 py-4 text-sm text-secondary"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </Layout>
  );
}
