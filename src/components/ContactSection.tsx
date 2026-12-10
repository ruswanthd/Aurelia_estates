import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Globe2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from 'lucide-react';
import { GLOBAL_OFFICES, PropertyItem } from '../data/estates';
import { submitEnquiry } from '../services/api';

interface ContactSectionProps {
  projects: PropertyItem[];
  preselectedProperty: string;
  onEnquirySubmitted?: () => void;
}

export function ContactSection({
  projects,
  preselectedProperty,
  onEnquirySubmitted,
}: ContactSectionProps) {
  const [officeIdx, setOfficeIdx] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [interest, setInterest] = useState(
    preselectedProperty || projects[0]?.title || 'Chalet Monolith'
  );
  const [viewingMode, setViewingMode] = useState<'in-person' | 'virtual-3d'>(
    'in-person'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedProperty) {
      setInterest(preselectedProperty);
    }
  }, [preselectedProperty]);

  useEffect(() => {
    if (!interest && projects.length > 0) {
      setInterest(projects[0].title);
    }
  }, [projects, interest]);

  const office = GLOBAL_OFFICES[officeIdx];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const saved = await submitEnquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        propertyInterestedIn: interest,
        viewingMode,
        message: message.trim(),
      });
      setSubmittedRef(saved.referenceCode);
      onEnquirySubmitted?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit enquiry. Ensure the backend server is running.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-white/10 bg-[#09090b] py-20 sm:py-24 lg:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-arch-grid opacity-45" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column */}
          <div className="space-y-8 lg:col-span-5">
            <div data-heading-parallax className="space-y-4">
              <div className="inline-flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#d4af37]" />
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d4af37]">
                  Private Concierge
                </span>
              </div>
              <h2 className="font-serif-display text-4xl font-medium leading-[1.08] tracking-tight text-[#f5f2eb] sm:text-5xl">
                Arrange a Private <span className="italic text-[#ebd38d]">Viewing</span>
              </h2>
              <p className="text-base leading-relaxed text-[#a1a1aa]">
                Connect directly with our senior architectural advisors for private
                on-site tours, helicopter transfers, or live 3D virtual walkthroughs.
              </p>
            </div>

            <div
              data-reveal
              className="space-y-4 rounded-2xl border border-white/10 bg-[#111116]/90 p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#d4af37]">
                  <Globe2 className="h-4 w-4" />
                  <span>Indian Ateliers</span>
                </span>
                <div className="flex items-center gap-1 rounded-full border border-white/10 bg-[#09090b] p-1">
                  {GLOBAL_OFFICES.map((item, idx) => (
                    <button
                      key={item.city}
                      type="button"
                      onClick={() => setOfficeIdx(idx)}
                      className={`min-h-[38px] rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                        officeIdx === idx
                          ? 'bg-[#d4af37] text-[#09090b]'
                          : 'text-[#a1a1aa] hover:text-[#f5f2eb]'
                      }`}
                    >
                      {item.city}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-1">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#71717a]">
                    {office.region}
                  </span>
                  <h3 className="font-serif-display mt-0.5 text-2xl font-medium text-[#f5f2eb]">
                    Aurelia {office.city}
                  </h3>
                </div>

                <div className="space-y-3 text-sm text-[#c4c4cc]">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" />
                    <span>{office.address}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-[#d4af37]" />
                    <a
                      href={`tel:${office.phone.replace(/\s+/g, '')}`}
                      className="link-hover min-h-[36px] tabular-nums"
                    >
                      {office.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 shrink-0 text-[#d4af37]" />
                    <a href={`mailto:${office.email}`} className="link-hover min-h-[36px]">
                      {office.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 shrink-0 text-[#d4af37]" />
                    <span>{office.hours}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Database-Connected Enquiry Form */}
          <div data-reveal className="lg:col-span-7">
            <div className="rounded-2xl border border-white/12 bg-[#111116] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.55)] sm:p-9">
              {submittedRef ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#d4af37]/15 text-[#ebd38d]">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d4af37]">
                    Saved to Database · {submittedRef}
                  </span>
                  <h3 className="font-serif-display mt-2 text-3xl font-medium text-[#f5f2eb]">
                    Your Private Advisor Will Contact You Shortly
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#a1a1aa]">
                    Thank you, <span className="font-medium text-[#f5f2eb]">{name}</span>.
                    Your confidential dossier request for{' '}
                    <span className="text-[#ebd38d]">{interest}</span> via{' '}
                    <span className="text-[#f5f2eb]">
                      {viewingMode === 'in-person'
                        ? 'In-Person Private Tour'
                        : 'Live 3D Architectural Walkthrough'}
                    </span>{' '}
                    has been stored and routed to our {office.city} desk.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null);
                      setName('');
                      setEmail('');
                      setPhone('');
                      setMessage('');
                    }}
                    className="btn-sweep mt-8 min-h-[44px] rounded-full border border-[#d4af37]/50 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#ebd38d]"
                  >
                    <span>Submit Another Enquiry</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
                    <div>
                      <h3 className="font-serif-display text-2xl font-medium text-[#f5f2eb]">
                        Confidential Dossier &amp; Viewing Request
                      </h3>
                      <p className="mt-0.5 text-xs text-[#a1a1aa]">
                        Direct response within 2 business hours · Discretion guaranteed
                      </p>
                    </div>
                    <Sparkles className="h-5 w-5 text-[#d4af37]" />
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-medium uppercase tracking-[0.16em] text-[#a1a1aa]">
                      Preferred Experience
                    </span>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setViewingMode('in-person')}
                        className={`min-h-[46px] rounded-xl border px-4 py-3 text-left text-xs font-semibold tracking-wide transition-all ${
                          viewingMode === 'in-person'
                            ? 'border-[#d4af37] bg-[#d4af37]/12 text-[#ebd38d]'
                            : 'border-white/10 bg-[#09090b]/60 text-[#a1a1aa] hover:border-white/25'
                        }`}
                      >
                        In-Person Private Estate Tour
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewingMode('virtual-3d')}
                        className={`min-h-[46px] rounded-xl border px-4 py-3 text-left text-xs font-semibold tracking-wide transition-all ${
                          viewingMode === 'virtual-3d'
                            ? 'border-[#d4af37] bg-[#d4af37]/12 text-[#ebd38d]'
                            : 'border-white/10 bg-[#09090b]/60 text-[#a1a1aa] hover:border-white/25'
                        }`}
                      >
                        Guided 3D Virtual Walkthrough
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium uppercase tracking-[0.16em] text-[#a1a1aa]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aarav Malhotra"
                        className="min-h-[46px] w-full rounded-xl border border-white/12 bg-[#09090b] px-4 py-3 text-base text-[#f5f2eb] placeholder-[#52525b] transition-colors focus:border-[#d4af37] focus:outline-none sm:text-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium uppercase tracking-[0.16em] text-[#a1a1aa]"
                      >
                        Private Email *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="aarav@privateoffice.in"
                        className="min-h-[46px] w-full rounded-xl border border-white/12 bg-[#09090b] px-4 py-3 text-base text-[#f5f2eb] placeholder-[#52525b] transition-colors focus:border-[#d4af37] focus:outline-none sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-medium uppercase tracking-[0.16em] text-[#a1a1aa]"
                      >
                        Telephone (Optional)
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98200 00000"
                        className="min-h-[46px] w-full rounded-xl border border-white/12 bg-[#09090b] px-4 py-3 text-base text-[#f5f2eb] placeholder-[#52525b] transition-colors focus:border-[#d4af37] focus:outline-none sm:text-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="contact-residence"
                        className="block text-xs font-medium uppercase tracking-[0.16em] text-[#a1a1aa]"
                      >
                        Residence of Interest
                      </label>
                      <select
                        id="contact-residence"
                        value={interest}
                        onChange={(e) => setInterest(e.target.value)}
                        className="min-h-[46px] w-full rounded-xl border border-white/12 bg-[#09090b] px-4 py-3 text-base text-[#f5f2eb] transition-colors focus:border-[#d4af37] focus:outline-none sm:text-sm"
                      >
                        {projects.map((prop) => (
                          <option key={prop.id} value={prop.title}>
                            {prop.title} ({prop.location})
                          </option>
                        ))}
                        <option value="Bespoke Off-Market Mandate">
                          Bespoke Off-Market Mandate
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium uppercase tracking-[0.16em] text-[#a1a1aa]"
                    >
                      Bespoke Requirements
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Preferred viewing dates, helipad arrival, or architectural specifications..."
                      className="w-full resize-none rounded-xl border border-white/12 bg-[#09090b] px-4 py-3.5 text-base text-[#f5f2eb] placeholder-[#52525b] transition-colors focus:border-[#d4af37] focus:outline-none sm:text-sm"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-300"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    data-magnetic
                    className="btn-sweep btn-sweep-gold flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-full bg-[#d4af37] px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#09090b] shadow-[0_12px_32px_rgba(212,175,55,0.28)] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Saving Enquiry...</span>
                      </>
                    ) : (
                      <>
                        <span>Request Confidential Consultation</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
