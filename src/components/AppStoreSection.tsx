import { useMemo, useState } from 'react';
import { Download, Search, Smartphone, Sparkles } from 'lucide-react';
import { APP_CATEGORIES, type AppCategory, type AppListing, isSafeAssetUrl } from '../types';
import { AppIcon } from './AppIcon';
import { AppDetailsModal } from './AppDetailsModal';

interface AppStoreSectionProps {
  apps: AppListing[];
  loading: boolean;
  error: string | null;
  isOwner?: boolean;
  onRetry: () => void;
  onRequestCustomApp: () => void;
  onOpenOwner: () => void;
}

export function AppStoreSection({
  apps,
  loading,
  error,
  isOwner = false,
  onRetry,
  onRequestCustomApp,
  onOpenOwner,
}: AppStoreSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | AppCategory>('All');
  const [selectedApp, setSelectedApp] = useState<AppListing | null>(null);

  const featuredApps = useMemo(
    () => apps.filter((app) => app.featured),
    [apps],
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return apps.filter((app) => {
      const matchesCategory = selectedCategory === 'All' || app.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.shortDescription.toLowerCase().includes(q) ||
        app.developer.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q)
      );
    });
  }, [apps, searchQuery, selectedCategory]);

  return (
    <section id="store" className="py-16 sm:py-24 border-b border-slate-200/80 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Heading & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8]">Android App Marketplace</p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Explore Published Apps
            </h2>
          </div>

          <div className="w-full md:w-80 lg:w-96">
            <label htmlFor="store-search" className="sr-only">
              Search Android apps
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="store-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search apps, categories, or developer..."
                className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto p-1.5 bg-slate-200/60 rounded-2xl w-full md:w-fit"
          role="tablist"
          aria-label="Filter apps by category"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'All'}
            onClick={() => setSelectedCategory('All')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Apps
          </button>
          {APP_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === category
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4 animate-pulse"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-2/3" />
                    <div className="h-3 bg-slate-200 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-10 bg-slate-100 rounded-xl" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="p-8 rounded-2xl bg-white border border-red-200 text-center space-y-4 shadow-xs">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Professional Empty State when no apps have been published yet */}
        {!loading && !error && apps.length === 0 && (
          <div className="p-8 sm:p-12 rounded-3xl bg-white border border-slate-200/90 shadow-sm text-center max-w-2xl mx-auto space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto">
              <Smartphone className="w-7 h-7 text-[#1D4ED8]" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                New Android Apps Coming Soon
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                AK AUWAL APP STORE is live and ready. Verified APK releases will appear here as soon as the store owner publishes them. Need a custom Android app right now?
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onRequestCustomApp}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                Request Custom App
              </button>
              <button
                type="button"
                onClick={onOpenOwner}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 text-sm font-semibold hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors cursor-pointer"
              >
                Owner: Publish First App
              </button>
            </div>
          </div>
        )}

        {/* Featured Apps Strip */}
        {!loading && !error && featuredApps.length > 0 && selectedCategory === 'All' && !searchQuery.trim() && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1D4ED8]">
              <Sparkles className="w-4 h-4" />
              <span>Featured Releases</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featuredApps.slice(0, 4).map((app) => (
                <article
                  key={`featured-${app.id}`}
                  className="p-6 rounded-2xl bg-white border border-blue-200/80 shadow-sm hover:-translate-y-0.5 hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between gap-5"
                >
                  <div className="flex items-start gap-4">
                    <AppIcon src={app.iconUrl} name={app.name} sizeClass="w-16 h-16" textClass="text-lg" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="font-display text-lg font-bold text-slate-900 truncate">
                        {app.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        <span className="text-[#1D4ED8] font-medium">{app.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">v{app.version}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{app.fileSize}</span>
                      </div>
                      <p className="text-sm text-slate-600 line-clamp-2 pt-1">
                        {app.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedApp(app)}
                      className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-sm font-semibold text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer"
                    >
                      View Details
                    </button>
                    <a
                      href={isSafeAssetUrl(app.apkUrl) ? app.apkUrl : '#'}
                      download={app.apkUrl.startsWith('/uploads/') ? `${app.name.replace(/[^a-zA-Z0-9_-]/g, '_')}.apk` : undefined}
                      target={app.apkUrl.startsWith('/uploads/') ? undefined : '_blank'}
                      rel={app.apkUrl.startsWith('/uploads/') ? undefined : 'noopener noreferrer'}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download APK</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Filtered App Catalog Grid */}
        {!loading && !error && apps.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {selectedCategory === 'All' ? 'All Applications' : `${selectedCategory} Apps`}
              </h3>
              <span className="text-xs text-slate-500 font-mono-tabular">
                {filteredApps.length} {filteredApps.length === 1 ? 'app' : 'apps'}
              </span>
            </div>

            {filteredApps.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-3">
                <p className="text-sm text-slate-600">
                  No applications match your current search or category filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-50 transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredApps.map((app) => (
                  <article
                    key={app.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200/90 hover:-translate-y-0.5 hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3.5">
                        <AppIcon src={app.iconUrl} name={app.name} sizeClass="w-14 h-14" />
                        <div className="min-w-0 flex-1">
                          <h4 className="font-display text-base font-bold text-slate-900 truncate">
                            {app.name}
                          </h4>
                          <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500 mt-0.5">
                            <span className="text-[#1D4ED8] font-medium">{app.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">v{app.version}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">{app.fileSize}</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {app.shortDescription}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                      <span className="text-xs text-slate-500 truncate">{app.developer}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="min-h-[40px] px-4 py-1.5 rounded-xl bg-blue-50 text-xs font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Details &amp; APK
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* App Details Modal */}
      <AppDetailsModal
        app={selectedApp}
        isOwner={isOwner}
        onClose={() => setSelectedApp(null)}
      />
    </section>
  );
}
