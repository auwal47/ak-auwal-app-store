import { useState } from 'react';
import { ArrowRight, Code2, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../types';

interface ServicesSectionProps {
  onSelectServiceType: (appType: string) => void;
}

const TARGET_AUDIENCES = [
  {
    index: '01.',
    title: 'Small Businesses',
    appType: 'Small Business App',
    detail: 'Customer booking, service catalogs, invoices, and direct WhatsApp ordering for local enterprises.',
  },
  {
    index: '02.',
    title: 'Schools & Students',
    appType: 'School / Student App',
    detail: 'Timetables, study materials, exam prep quizzes, attendance tracking, and campus notices.',
  },
  {
    index: '03.',
    title: 'Shops & Supermarkets',
    appType: 'Shop / Supermarket App',
    detail: 'Barcode inventory control, daily sales records, stock alerts, and product price catalogs.',
  },
  {
    index: '04.',
    title: 'Tailors & Fashion Designers',
    appType: 'Tailor / Fashion Designer App',
    detail: 'Client measurement records, style lookbooks, sewing order deadlines, and balance tracking.',
  },
  {
    index: '05.',
    title: 'Personal Projects',
    appType: 'Personal Project',
    detail: 'Habit trackers, community directories, faith tools, or specialized utilities built for your audience.',
  },
  {
    index: '06.',
    title: 'Other Business Ideas',
    appType: 'Other Business Idea',
    detail: 'Custom Android workflows tailored from scratch to solve the exact challenges of your venture.',
  },
];

export function ServicesSection({ onSelectServiceType }: ServicesSectionProps) {
  const [studioImgFailed, setStudioImgFailed] = useState(false);

  const servicesWhatsAppUrl = buildWhatsAppUrl(
    'Hello AK AUWAL, I saw your App Development Services on AK AUWAL APP STORE and would like to hire you to build an Android app.',
  );

  return (
    <section id="services" className="py-16 sm:py-24 border-b border-slate-200/80 bg-[#F1F5F9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy & CTAs */}
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8]">
              Custom Android Development
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight text-balance">
              Have an App Idea? Let&apos;s Build It.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              From local retail shops to growing schools and creative studios, AK AUWAL APP STORE designs and builds fast, reliable Android applications built for real-world use.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => onSelectServiceType('Small Business App')}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1D4ED8] text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Request an App</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={servicesWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-6 py-3 rounded-xl bg-white border border-slate-300 text-slate-900 font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#1D4ED8]" />
                <span>Hire Me on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Studio Visual */}
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-md shadow-slate-900/5">
              {!studioImgFailed ? (
                <img
                  src="/src/assets/images/modern_studio_desk_1796609891443.jpg"
                  alt="Modern Android app engineering studio workspace"
                  referrerPolicy="no-referrer"
                  onError={() => setStudioImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center gap-3">
                  <Code2 className="w-12 h-12 text-[#1D4ED8]" />
                  <p className="font-display text-lg font-semibold text-slate-900">Custom Android Development</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Numbered Audiences Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {TARGET_AUDIENCES.map((item) => (
            <div
              key={item.index}
              className="p-6 rounded-2xl bg-white border border-slate-200/90 hover:-translate-y-0.5 hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-mono-tabular font-semibold text-[#1D4ED8]">
                  {item.index}
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.detail}
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onSelectServiceType(item.appType)}
                  className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] inline-flex items-center gap-1.5 transition-colors cursor-pointer py-1"
                >
                  <span>Start this project</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
