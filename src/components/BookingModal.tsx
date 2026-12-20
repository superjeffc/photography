import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { X, Sparkles, MapPin, CheckCircle2, Mail, Clock, Send, Camera, Users } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialLocation?: string;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  initialLocation = ''
}) => {
  const isPackage = initialLocation?.includes('($');
  const [selectedPackage, setSelectedPackage] = useState(isPackage ? initialLocation : '');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    location: !isPackage && initialLocation ? initialLocation : 'Central Park & Bow Bridge',
    sessionType: 'Couples',
    guestsCount: '2 People',
    message: '',
    // Anti-spam Honeypot field (invisible to real humans)
    website_hp: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [inquiryId, setInquiryId] = useState('');

  useEffect(() => {
    if (initialLocation) {
      if (initialLocation.includes('($')) {
        setSelectedPackage(initialLocation);
      } else {
        setFormData((prev) => ({ ...prev, location: initialLocation }));
      }
    }
  }, [initialLocation]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSubmitted(false);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Anti-Spam Honeypot check: If the hidden honeypot field is filled out, reject bot submission
    if (formData.website_hp && formData.website_hp.length > 0) {
      console.warn('Spam bot detected and blocked via Honeypot protection.');
      setSubmitted(true);
      return;
    }

    setSubmitting(true);
    const randomId = 'NYC-' + Math.floor(100000 + Math.random() * 900000);
    setInquiryId(randomId);

    const scriptUrl = import.meta.env.VITE_GOOGLE_SCRIPT_URL || 'https://script.google.com/macros/s/AKfycbxYbk1jeqQnI8E7URxiZ5kmpxNKLWVJP5LldClN43qQd4lDZ_gS54JyYgIeS7miGdf6/exec';

    if (scriptUrl) {
      try {
        const payload = {
          inquiryId: randomId,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          location: formData.location,
          sessionType: formData.sessionType,
          guestsCount: formData.guestsCount,
          date: formData.date,
          message: selectedPackage
            ? `[Package: ${selectedPackage}] [Party: ${formData.guestsCount}] ${formData.message}`.trim()
            : `[Party: ${formData.guestsCount}] ${formData.message}`.trim(),
        };

        const response = await fetch(scriptUrl, {
          method: 'POST',
          headers: {
            // Crucial: Avoids OPTIONS preflight so Apps Script receives e.postData intact
            'Content-Type': 'text/plain;charset=utf-8',
          },
          body: JSON.stringify(payload),
        });

        try {
          const result = await response.json();
          console.log('Form submission result:', result);
        } catch {
          console.log('Form submitted successfully to Google Apps Script');
        }
      } catch (err) {
        console.error('Failed to dispatch Google Script Webhook:', err);
      }
    }

    // Trigger confetti celebration
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#fbbf24', '#ffffff']
      });
    } catch (err) {
      console.log('Confetti trigger:', err);
    }

    setSubmitting(false);
    setSubmitted(true);
  };

  const resetForm = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] h-dvh flex items-center justify-center px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetForm();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        className="relative max-w-2xl w-full max-h-full flex flex-col bg-white rounded-2xl sm:rounded-3xl border border-amber-400/60 shadow-2xl gold-glow-lg text-slate-800 overflow-hidden"
      >
        {!submitted ? (
          <>
            {/* Sticky Modal Header */}
            <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-8 sm:pt-7 sm:pb-4 border-b border-slate-100 bg-white">
              <h3 id="booking-modal-title" className="text-lg sm:text-3xl font-serif font-bold text-slate-900 leading-tight">
                Book Your <span className="text-gradient-amber">NYC Photography Shoot</span>
              </h3>
              <button
                type="button"
                onClick={resetForm}
                aria-label="Close booking modal"
                className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Modal Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 sm:px-8 sm:py-6 space-y-4 sm:space-y-5">
              {/* Modal Intro */}
              <div className="space-y-2 text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 text-xs font-bold border border-amber-500/30">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Instant Availability & Booking Inquiry</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600">
                  Fill out the form below to check availability and share details for your NYC photo session.
                </p>
                {selectedPackage && (
                  <div className="pt-0.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-900 text-xs font-semibold">
                      Package: {selectedPackage}
                    </span>
                  </div>
                )}
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
                
                {/* Anti-Spam Honeypot Field - Hidden from humans, traps spambots */}
                <div className="sr-only opacity-0 pointer-events-none" aria-hidden="true">
                  <label htmlFor="website_hp">Leave this empty</label>
                  <input
                    type="text"
                    id="website_hp"
                    name="website_hp"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.website_hp}
                    onChange={(e) => setFormData({ ...formData, website_hp: e.target.value })}
                  />
                </div>

                {/* Row 1: Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="e.g. Sarah Jenkins"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full min-w-0 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 text-base sm:text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="sarah@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full min-w-0 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 text-base sm:text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                {/* Row 2: Phone & Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="(212) 555-0199"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full min-w-0 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 text-base sm:text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Target Date / Preferred Month *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="block w-full min-w-0 appearance-none px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-base sm:text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                {/* Row 3: Location Dropdown & Session Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="min-w-0">
                    <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" /> Preferred NYC Location *
                    </label>
                    <select
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full min-w-0 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-base sm:text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:bg-white transition-colors"
                    >
                      <option value="Central Park">Central Park</option>
                      <option value="SoHo">SoHo</option>
                      <option value="Brooklyn Bridge">Brooklyn Bridge</option>
                      <option value="DUMBO">DUMBO</option>
                      <option value="Gantry Plaza State Park">Gantry Plaza State Park</option>
                      <option value="Times Square">Times Square</option>
                      <option value="Custom NYC Location">Custom NYC Location / Studio</option>
                    </select>
                  </div>

                  <div className="min-w-0">
                    <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <Camera className="w-3.5 h-3.5 text-amber-600 shrink-0" /> Session Type *
                    </label>
                    <select
                      value={formData.sessionType}
                      onChange={(e) => setFormData({ ...formData, sessionType: e.target.value })}
                      className="w-full min-w-0 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-base sm:text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:bg-white transition-colors"
                    >
                      <option value="Couples">Couples</option>
                      <option value="Solo Portrait / Branding">Solo Portrait / Personal Branding</option>
                      <option value="Family / Maternity">Family / Maternity</option>
                    </select>
                  </div>
                </div>

                {/* Row 4: Party Size / Group Size */}
                <div className="min-w-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-amber-600 shrink-0" /> Party Size / Number of People *
                    </span>
                    <span className="text-[11px] text-slate-500 font-normal lowercase">Up to 2 people included</span>
                  </label>
                  <select
                    value={formData.guestsCount}
                    onChange={(e) => setFormData({ ...formData, guestsCount: e.target.value })}
                    className="w-full min-w-0 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-base sm:text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:bg-white transition-colors"
                  >
                    <option value="1 Person (Solo)">1 Person (Solo Portrait / Headshot)</option>
                    <option value="2 People (Couples / Duo)">2 People (Couples / Duo — Base Package Included)</option>
                    <option value="3 People (+$50)">3 People (+1 Additional Guest: +$50)</option>
                    <option value="4 People (+$100)">4 People (+2 Additional Guests: +$100)</option>
                    <option value="5+ People (Family / Group)">5+ People (Family / Group)</option>
                  </select>
                </div>

                {/* Message / Details */}
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Vision, Outfit Ideas & Questions (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Tell us a bit about your vision or any special requests (e.g. preferred locations, golden hour vs sunrise)..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full min-w-0 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400 text-base sm:text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:bg-white transition-colors"
                  />
                </div>

                {/* Submit Action */}
                <div className="pt-1.5 sm:pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 sm:py-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 font-extrabold text-sm uppercase tracking-wider shadow-xl gold-glow hover:scale-[1.01] transition-transform flex items-center justify-center gap-2 disabled:opacity-75"
                  >
                    <Send className="w-4 h-4 fill-slate-950" />
                    {submitting ? 'Sending Inquiry...' : 'Submit Inquiry'}
                  </button>
                </div>

                <div className="space-y-1 text-center pb-1">
                  <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>Jeff guarantees a personal reply & route plan within 24 hours.</span>
                  </p>
                  <p className="text-[10.5px] text-slate-400">
                    A $100 non-refundable deposit reserves your date and time. Flexible rescheduling is available for rain or with 48 hours notice.
                  </p>
                </div>

              </form>
            </div>
          </>
        ) : (
          /* Confirmation Success Screen */
          <div className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-6 sm:p-10">
            <button
              type="button"
              onClick={resetForm}
              aria-label="Close booking modal"
              className="absolute top-4 right-4 sm:top-5 sm:right-5 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-5 sm:space-y-6 text-center py-2 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500/20 border-2 border-amber-500 text-amber-600 flex items-center justify-center mx-auto gold-glow">
                <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 stroke-[2.5]" />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-mono text-amber-700 uppercase tracking-widest block font-bold">
                  Inquiry Received • Reference {inquiryId}
                </span>
                <h3 id="booking-modal-title" className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                  Thank You, {formData.name}!
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Your NYC photography session request for <strong className="text-amber-800">{formData.location}</strong> has been received!
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-amber-300 max-w-md mx-auto text-left text-xs space-y-2 shadow-sm">
                {selectedPackage && (
                  <div className="flex justify-between gap-3 border-b border-slate-200 pb-2">
                    <span className="text-slate-500 shrink-0">Package:</span>
                    <span className="font-bold text-amber-700 text-right">{selectedPackage}</span>
                  </div>
                )}
                <div className="flex justify-between gap-3 border-b border-slate-200 pb-2">
                  <span className="text-slate-500 shrink-0">Location:</span>
                  <span className="font-bold text-slate-900 text-right">{formData.location}</span>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-200 pb-2">
                  <span className="text-slate-500 shrink-0">Session Type:</span>
                  <span className="font-bold text-slate-900 text-right">{formData.sessionType}</span>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-200 pb-2">
                  <span className="text-slate-500 shrink-0">Party Size:</span>
                  <span className="font-bold text-slate-900 text-right">{formData.guestsCount}</span>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-200 pb-2">
                  <span className="text-slate-500 shrink-0">Requested Date:</span>
                  <span className="font-bold text-slate-900 text-right">{formData.date || 'Flexible / To Be Confirmed'}</span>
                </div>
                <div className="flex justify-between gap-3 border-b border-slate-200 pb-2">
                  <span className="text-slate-500 shrink-0">Booking Policy:</span>
                  <span className="font-semibold text-amber-900 text-right">$100 non-refundable deposit (flexible rescheduling)</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500 shrink-0">Response Guaranteed:</span>
                  <span className="font-bold text-amber-700 text-right">Within 24 Hours</span>
                </div>
              </div>

              <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={`mailto:jeff@superjeffc.com?subject=Inquiry ${inquiryId}`}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 text-slate-800 hover:text-slate-900 border border-slate-200 hover:bg-slate-200 text-xs font-bold flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4 text-amber-600" />
                  Email Direct
                </a>
                <button
                  type="button"
                  onClick={resetForm}
                  className="w-full sm:w-auto px-8 py-3 rounded-xl bg-amber-500 text-white font-extrabold text-xs uppercase tracking-wider gold-glow"
                >
                  Done / Back to Site
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
