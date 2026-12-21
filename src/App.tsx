import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from './lib/firebase';
import { fetchPublishedApps } from './services/storeService';
import { type AppListing, isOwnerEmail } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AppStoreSection } from './components/AppStoreSection';
import { ServicesSection } from './components/ServicesSection';
import { ProjectRequestSection } from './components/ProjectRequestSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { OwnerDashboard } from './components/OwnerDashboard';
import { PrivacyPolicy } from './components/PrivacyPolicy';

function StorefrontApp() {
  const [activeView, setActiveView] = useState<'store' | 'owner'>('store');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [apps, setApps] = useState<AppListing[]>([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [appsError, setAppsError] = useState<string | null>(null);

  const [preselectedAppType, setPreselectedAppType] = useState<string | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadPublishedApps = useCallback(async () => {
    setLoadingApps(true);
    setAppsError(null);
    try {
      const list = await fetchPublishedApps();
      setApps(list);
    } catch (err) {
      setAppsError(
        err instanceof Error
          ? err.message
          : 'Unable to load published applications right now.',
      );
    } finally {
      setLoadingApps(false);
    }
  }, []);

  useEffect(() => {
    void loadPublishedApps();
  }, [loadPublishedApps]);

  const scrollToSection = (sectionId: string) => {
    if (activeView !== 'store') {
      setActiveView('store');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenOwner = () => {
    setActiveView('owner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectServiceType = (appType: string) => {
    setPreselectedAppType(appType);
    scrollToSection('request-app');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Header
        activeView={activeView}
        onOpenOwner={handleOpenOwner}
        onBackToStore={(sectionId) => scrollToSection(sectionId || 'top')}
      />

      <main className="flex-1">
        {activeView === 'owner' ? (
          <OwnerDashboard
            user={user}
            authReady={authReady}
            onBackToStore={() => scrollToSection('top')}
            onAppsChanged={() => void loadPublishedApps()}
          />
        ) : (
          <>
            <HeroSection
              onExploreApps={() => scrollToSection('store')}
              onDevelopApp={() => scrollToSection('request-app')}
            />
            <AppStoreSection
              apps={apps}
              loading={loadingApps}
              error={appsError}
              isOwner={Boolean(
                user && user.emailVerified && isOwnerEmail(user.email),
              )}
              onRetry={() => void loadPublishedApps()}
              onRequestCustomApp={() => scrollToSection('request-app')}
              onOpenOwner={handleOpenOwner}
            />
            <ServicesSection onSelectServiceType={handleSelectServiceType} />
            <ProjectRequestSection preselectedAppType={preselectedAppType} />
            <AboutSection />
          </>
        )}
      </main>

      <Footer
        onOpenOwner={handleOpenOwner}
        onNavigateSection={scrollToSection}
      />
    </div>
  );
}

export default function App() {
  if (window.location.pathname.replace(/\/+$/, '') === '/privacy-policy') {
    return (
      <ErrorBoundary>
        <PrivacyPolicy />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
