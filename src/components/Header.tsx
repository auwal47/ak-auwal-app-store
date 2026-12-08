import { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../types';

interface HeaderProps {
  activeView: 'store' | 'owner';
  onOpenOwner: () => void;
  onBackToStore: (sectionId?: string) => void;
}

export function Header({ activeView, onOpenOwner, onBackToStore }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerWhatsAppUrl = buildWhatsAppUrl(
    'Hello AK AUWAL, I visited AK AUWAL APP STORE and would like to make an enquiry.',
  );

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (activeView !== 'store') {
      onBackToStore(sectionId);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 h-14 md:h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Title */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            onBackToStore('top');
          }}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
        >
          AK AUWAL APP STORE
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleNavClick('store')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Apps
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('services')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('request-app')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Request App
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('about')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenOwner();
            }}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'owner'
                ? 'text-[#1D4ED8] font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Owner
          </button>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={headerWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-14 bg-white/98 backdrop-blur-lg border-b border-slate-200 shadow-xl px-4 py-4 space-y-1 z-50">
          <button
            type="button"
            onClick={() => handleNavClick('store')}
            className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-slate-700 hover:text-[#1D4ED8] hover:bg-slate-50 rounded-xl transition-colors"
          >
            Apps Marketplace
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('services')}
            className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-slate-700 hover:text-[#1D4ED8] hover:bg-slate-50 rounded-xl transition-colors"
          >
            App Development Services
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('request-app')}
            className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-slate-700 hover:text-[#1D4ED8] hover:bg-slate-50 rounded-xl transition-colors"
          >
            Request Custom App
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('about')}
            className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-slate-700 hover:text-[#1D4ED8] hover:bg-slate-50 rounded-xl transition-colors"
          >
            About AK AUWAL
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenOwner();
            }}
            className="w-full min-h-[44px] px-3 text-left text-sm font-semibold text-[#1D4ED8] hover:bg-blue-50 rounded-xl transition-colors"
          >
            Owner Admin Dashboard
          </button>
          <div className="pt-2 border-t border-slate-200">
            <a
              href={headerWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#1E40AF] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
