import { Mail, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, CONTACT_EMAIL, WHATSAPP_DISPLAY_NUMBER } from '../types';

interface FooterProps {
  onOpenOwner: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onOpenOwner, onNavigateSection }: FooterProps) {
  const footerWhatsAppUrl = buildWhatsAppUrl(
    'Hello AK AUWAL, I am contacting you from AK AUWAL APP STORE.',
  );

  return (
    <footer className="bg-[#0F172A] text-slate-300 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <p className="font-display text-lg font-bold text-white">AK AUWAL APP STORE</p>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Your Idea. My Creativity. Your Own App. Discover useful Android apps or commission custom mobile software.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Navigation
            </p>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('store')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Explore Apps
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('services')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  App Development
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('request-app')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Request an App
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <a
                  href="/privacy-policy"
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenOwner}
                  className="text-blue-400 hover:underline transition-colors cursor-pointer"
                >
                  Owner Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Direct Contact
            </p>
            <p className="text-sm text-slate-300 font-mono-tabular">
              WhatsApp: {WHATSAPP_DISPLAY_NUMBER}
            </p>
            <p className="text-sm text-slate-300">
              Email:{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-blue-400 hover:underline break-all"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={footerWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-blue-600 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-sm font-medium hover:border-blue-500 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-blue-400" />
                <span>Send Email</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} AK AUWAL APP STORE. All rights reserved.</p>
          <p>Android App Marketplace &amp; Custom Development</p>
        </div>
      </div>
    </footer>
  );
}
