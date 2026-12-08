import { type FormEvent, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, Mail, MessageCircle, Send } from 'lucide-react';
import { submitProjectEnquiry } from '../services/storeService';
import { buildWhatsAppUrl, CONTACT_EMAIL, type EnquiryFormPayload } from '../types';

interface ProjectRequestSectionProps {
  preselectedAppType?: string;
}

const APP_TYPE_OPTIONS = [
  'Small Business App',
  'School / Student App',
  'Shop / Supermarket App',
  'Tailor / Fashion Designer App',
  'Personal Project',
  'Other Business Idea',
];

export function ProjectRequestSection({ preselectedAppType }: ProjectRequestSectionProps) {
  const formLoadedAtRef = useRef<number>(Date.now());

  const [form, setForm] = useState<EnquiryFormPayload>({
    fullName: '',
    whatsappPhone: '',
    appType: preselectedAppType || 'Small Business App',
    ideaDescription: '',
    estimatedBudget: '',
    additionalRequirements: '',
  });
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<EnquiryFormPayload | null>(null);

  useEffect(() => {
    if (preselectedAppType) {
      setForm((prev) => ({ ...prev, appType: preselectedAppType }));
    }
  }, [preselectedAppType]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const elapsedMs = Date.now() - formLoadedAtRef.current;
      await submitProjectEnquiry(form, elapsedMs, honeypot);
      setSubmittedSummary({ ...form });
      setForm({
        fullName: '',
        whatsappPhone: '',
        appType: 'Small Business App',
        ideaDescription: '',
        estimatedBudget: '',
        additionalRequirements: '',
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit your request. Please check your details and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const directWhatsAppUrl = buildWhatsAppUrl(
    `Hello AK AUWAL, I want to request a custom Android app (${form.appType || 'Custom App'}).`,
  );

  const submittedWhatsAppUrl = submittedSummary
    ? buildWhatsAppUrl(
        `Hello AK AUWAL, I just submitted a project request on AK AUWAL APP STORE.\nName: ${submittedSummary.fullName}\nApp Type: ${submittedSummary.appType}\nIdea: ${submittedSummary.ideaDescription}`,
      )
    : directWhatsAppUrl;

  return (
    <section id="request-app" className="py-16 sm:py-24 border-b border-slate-200/80 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Context & Direct Contact Options */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8]">
                Start Your Project
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
                Request Your Custom Android App
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Tell us what your business or project needs. Your request is saved securely for AK AUWAL to review, or you can message directly on WhatsApp or email.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Prefer Direct Contact?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Discuss features, timelines, and pricing directly on WhatsApp (+234 916 804 1310) or email{' '}
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#1D4ED8] font-medium hover:underline break-all">
                  {CONTACT_EMAIL}
                </a>
                .
              </p>
              <div className="space-y-2.5">
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#1D4ED8] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#1E40AF] shadow-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message on WhatsApp</span>
                </a>
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Custom Android App Request - AK AUWAL APP STORE')}`}
                  className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-semibold text-sm flex items-center justify-center gap-2 hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#1D4ED8]" />
                  <span>Email {CONTACT_EMAIL}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Project Enquiry Form */}
          <div className="lg:col-span-7">
            {submittedSummary ? (
              <div className="p-6 sm:p-8 rounded-2xl bg-[#F8FAFC] border border-emerald-200 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#059669] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      Project Request Received
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Thank you, {submittedSummary.fullName}. Your Android app enquiry has been saved securely. We will reach out on WhatsApp ({submittedSummary.whatsappPhone}) shortly.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <a
                    href={submittedWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] px-5 py-3 rounded-xl bg-[#1D4ED8] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send Summary on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      formLoadedAtRef.current = Date.now();
                      setSubmittedSummary(null);
                    }}
                    className="min-h-[48px] px-5 py-3 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:border-slate-300 transition-colors cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="p-6 sm:p-8 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-5"
              >
                {/* Anti-spam honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="enquiry-website">Website</label>
                  <input
                    id="enquiry-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="fullName" className="block text-sm font-semibold text-slate-800">
                      Full Name <span className="text-[#1D4ED8]">*</span>
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      maxLength={120}
                      value={form.fullName}
                      onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                      placeholder="e.g. Ibrahim Musa"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="whatsappPhone" className="block text-sm font-semibold text-slate-800">
                      WhatsApp Phone Number <span className="text-[#1D4ED8]">*</span>
                    </label>
                    <input
                      id="whatsappPhone"
                      type="tel"
                      required
                      maxLength={30}
                      value={form.whatsappPhone}
                      onChange={(e) => setForm((p) => ({ ...p, whatsappPhone: e.target.value }))}
                      placeholder="e.g. +234 916 804 1310"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="appType" className="block text-sm font-semibold text-slate-800">
                      Type of App Wanted <span className="text-[#1D4ED8]">*</span>
                    </label>
                    <select
                      id="appType"
                      value={form.appType}
                      onChange={(e) => setForm((p) => ({ ...p, appType: e.target.value }))}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                    >
                      {APP_TYPE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="estimatedBudget" className="block text-sm font-semibold text-slate-800">
                      Estimated Budget <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      id="estimatedBudget"
                      type="text"
                      maxLength={100}
                      value={form.estimatedBudget}
                      onChange={(e) => setForm((p) => ({ ...p, estimatedBudget: e.target.value }))}
                      placeholder="e.g. Flexible / ₦150,000 / $200"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ideaDescription" className="block text-sm font-semibold text-slate-800">
                    Description of Your Idea <span className="text-[#1D4ED8]">*</span>
                  </label>
                  <textarea
                    id="ideaDescription"
                    required
                    rows={4}
                    maxLength={3000}
                    value={form.ideaDescription}
                    onChange={(e) => setForm((p) => ({ ...p, ideaDescription: e.target.value }))}
                    placeholder="Describe what your Android app should do, who will use it, and the main features you need..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 resize-y"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="additionalRequirements" className="block text-sm font-semibold text-slate-800">
                    Additional Requirements <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    id="additionalRequirements"
                    rows={2}
                    maxLength={2000}
                    value={form.additionalRequirements}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, additionalRequirements: e.target.value }))
                    }
                    placeholder="Offline support, WhatsApp notifications, receipt printing, specific colors, or deadline..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 resize-y"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#1D4ED8] text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] disabled:opacity-60 shadow-sm transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Project Request</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
