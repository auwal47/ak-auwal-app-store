import { useState } from 'react';

export function AboutSection() {
  const [emblemFailed, setEmblemFailed] = useState(false);

  return (
    <section id="about" className="py-16 sm:py-24 border-b border-slate-200/80 bg-[#F1F5F9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-4 flex justify-center lg:justify-start">
            <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-lg shadow-blue-900/10 flex items-center justify-center">
              {!emblemFailed ? (
                <img
                  src="/src/assets/images/modern_ak_emblem_1796609892172.jpg"
                  alt="AK AUWAL APP STORE royal cobalt emblem"
                  referrerPolicy="no-referrer"
                  onError={() => setEmblemFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-display text-5xl font-bold text-[#1D4ED8]">AK</span>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-5">
            <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8]">
              About AK AUWAL APP STORE
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
              &ldquo;Your Idea. My Creativity. Your Own App.&rdquo;
            </h2>
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-2xl">
              AK AUWAL APP STORE is an independent Android application platform built for two clear purposes: helping visitors discover useful, ready-to-install Android apps, and giving individuals, schools, shops, and small businesses a direct place to request custom Android apps crafted around their needs.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              Every app listed here is published directly by AK AUWAL, and every custom app enquiry goes straight to the developer for clear communication from concept to working APK.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
