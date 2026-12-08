import { type ChangeEvent, type FormEvent, useCallback, useEffect, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FileArchive,
  ImagePlus,
  Loader2,
  LogOut,
  MessageCircle,
  Plus,
  Shield,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import {
  createAppListing,
  deleteAppListing,
  deleteEnquiry,
  fetchAllAppsForOwner,
  fetchEnquiriesForOwner,
  updateAppListing,
  updateEnquiryStatus,
  uploadAssetFile,
} from '../services/storeService';
import {
  APP_CATEGORIES,
  APP_LIMITS,
  type AppCategory,
  type AppFormPayload,
  type AppListing,
  type EnquiryStatus,
  isOwnerEmail,
  OWNER_EMAIL,
  type ProjectEnquiry,
} from '../types';
import { AppIcon } from './AppIcon';

interface OwnerDashboardProps {
  user: User | null;
  authReady: boolean;
  onBackToStore: () => void;
  onAppsChanged: () => void;
}

const EMPTY_FORM: AppFormPayload = {
  name: '',
  category: 'Business',
  shortDescription: '',
  description: '',
  version: '1.0.0',
  fileSize: '',
  developer: 'AK AUWAL',
  iconUrl: '',
  apkUrl: '',
  screenshots: [],
  featured: false,
  published: true,
};

function sanitizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  return digits;
}

export function OwnerDashboard({
  user,
  authReady,
  onBackToStore,
  onAppsChanged,
}: OwnerDashboardProps) {
  const [activeTab, setActiveTab] = useState<'apps' | 'enquiries' | 'guide'>('apps');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [apps, setApps] = useState<AppListing[]>([]);
  const [enquiries, setEnquiries] = useState<ProjectEnquiry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [form, setForm] = useState<AppFormPayload>(EMPTY_FORM);
  const [screenshotUrlInput, setScreenshotUrlInput] = useState('');
  const [savingApp, setSavingApp] = useState(false);
  const [uploadingField, setUploadingField] = useState<'icon' | 'apk' | 'screenshot' | null>(null);
  const [formFeedback, setFormFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [confirmDeleteAppId, setConfirmDeleteAppId] = useState<string | null>(null);
  const [confirmDeleteEnqId, setConfirmDeleteEnqId] = useState<string | null>(null);

  const isVerifiedOwner = Boolean(
    user && user.emailVerified && isOwnerEmail(user.email),
  );

  const loadOwnerData = useCallback(async () => {
    if (!isVerifiedOwner) return;
    setLoadingData(true);
    setDataError(null);
    try {
      const [allApps, allEnquiries] = await Promise.all([
        fetchAllAppsForOwner(),
        fetchEnquiriesForOwner(),
      ]);
      setApps(allApps);
      setEnquiries(allEnquiries);
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Unable to load dashboard data. Please refresh.',
      );
    } finally {
      setLoadingData(false);
    }
  }, [isVerifiedOwner]);

  useEffect(() => {
    if (authReady && isVerifiedOwner) {
      void loadOwnerData();
    }
  }, [authReady, isVerifiedOwner, loadOwnerData]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign in failed.';
      if (msg.includes('popup-blocked')) {
        setAuthError('Your browser blocked the Google sign-in popup. Please allow popups for this site and tap Sign In again.');
      } else if (msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in was cancelled. Tap Sign In with Google whenever you are ready.');
      } else if (msg.includes('unauthorized-domain')) {
        setAuthError(
          `This website domain (${window.location.hostname}) is not authorized in Firebase yet. Add it under Firebase Console → Authentication → Settings → Authorized domains.`,
        );
      } else {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setApps([]);
    setEnquiries([]);
  };

  const openCreateForm = () => {
    setEditingAppId(null);
    setForm(EMPTY_FORM);
    setScreenshotUrlInput('');
    setFormFeedback(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditForm = (app: AppListing) => {
    setEditingAppId(app.id);
    setForm({
      name: app.name,
      category: app.category,
      shortDescription: app.shortDescription,
      description: app.description,
      version: app.version,
      fileSize: app.fileSize,
      developer: app.developer,
      iconUrl: app.iconUrl,
      apkUrl: app.apkUrl,
      screenshots: [...app.screenshots],
      featured: app.featured,
      published: app.published,
    });
    setScreenshotUrlInput('');
    setFormFeedback(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    kind: 'icon' | 'apk' | 'screenshot',
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !user) return;
    setFormFeedback(null);
    setUploadingField(kind);

    try {
      const idToken = await user.getIdToken();
      if (kind === 'screenshot') {
        const remainingSlots = APP_LIMITS.screenshotsMax - form.screenshots.length;
        const selected = Array.from(files).slice(0, Math.max(0, remainingSlots));
        if (selected.length === 0) {
          setFormFeedback({
            type: 'error',
            text: `Maximum ${APP_LIMITS.screenshotsMax} screenshots reached. Remove one to upload another.`,
          });
          return;
        }
        const uploadedUrls: string[] = [];
        for (const file of selected) {
          const result = await uploadAssetFile(file, 'screenshot', idToken);
          uploadedUrls.push(result.url);
        }
        setForm((prev) => ({
          ...prev,
          screenshots: [...prev.screenshots, ...uploadedUrls].slice(0, APP_LIMITS.screenshotsMax),
        }));
        setFormFeedback({
          type: 'success',
          text: `${uploadedUrls.length} screenshot${uploadedUrls.length > 1 ? 's' : ''} uploaded.`,
        });
      } else {
        const result = await uploadAssetFile(files[0], kind, idToken);
        if (kind === 'icon') {
          setForm((prev) => ({ ...prev, iconUrl: result.url }));
          setFormFeedback({ type: 'success', text: 'App icon uploaded.' });
        } else {
          setForm((prev) => ({
            ...prev,
            apkUrl: result.url,
            fileSize: prev.fileSize.trim() || result.formattedSize,
          }));
          setFormFeedback({
            type: 'success',
            text: `APK uploaded (${result.formattedSize}). File size filled automatically.`,
          });
        }
      }
    } catch (err) {
      setFormFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Upload failed. Please try again.',
      });
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const handleAddScreenshotUrl = () => {
    const clean = screenshotUrlInput.trim();
    if (!clean) return;
    if (form.screenshots.length >= APP_LIMITS.screenshotsMax) {
      setFormFeedback({
        type: 'error',
        text: `Maximum ${APP_LIMITS.screenshotsMax} screenshots allowed.`,
      });
      return;
    }
    setForm((prev) => ({ ...prev, screenshots: [...prev.screenshots, clean] }));
    setScreenshotUrlInput('');
  };

  const handleSaveApp = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormFeedback(null);
    setSavingApp(true);

    try {
      if (editingAppId) {
        await updateAppListing(editingAppId, form);
        setFormFeedback({ type: 'success', text: 'App updated and saved.' });
      } else {
        await createAppListing(form, user.uid);
        setFormFeedback({ type: 'success', text: 'New app published to your store database.' });
      }
      await loadOwnerData();
      onAppsChanged();
      setShowForm(false);
      setEditingAppId(null);
    } catch (err) {
      setFormFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not save app details.',
      });
    } finally {
      setSavingApp(false);
    }
  };

  const handleToggleField = async (app: AppListing, field: 'published' | 'featured') => {
    try {
      await updateAppListing(app.id, {
        name: app.name,
        category: app.category,
        shortDescription: app.shortDescription,
        description: app.description,
        version: app.version,
        fileSize: app.fileSize,
        developer: app.developer,
        iconUrl: app.iconUrl,
        apkUrl: app.apkUrl,
        screenshots: app.screenshots,
        featured: field === 'featured' ? !app.featured : app.featured,
        published: field === 'published' ? !app.published : app.published,
      });
      await loadOwnerData();
      onAppsChanged();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update app status.');
    }
  };

  const handleDeleteApp = async (appId: string) => {
    try {
      await deleteAppListing(appId);
      setConfirmDeleteAppId(null);
      await loadOwnerData();
      onAppsChanged();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to delete app.');
    }
  };

  const handleEnquiryStatusChange = async (id: string, status: EnquiryStatus) => {
    try {
      await updateEnquiryStatus(id, status);
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update enquiry status.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      await deleteEnquiry(id);
      setConfirmDeleteEnqId(null);
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to delete enquiry.');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="flex items-center gap-3 text-slate-600 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
          <span>Checking owner session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16 sm:py-24">
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-6">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
            <Shield className="w-6 h-6 text-[#1D4ED8]" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Owner Admin Sign In
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in with your verified Google account ({OWNER_EMAIL}) to add, edit, or delete Android apps, upload APK files and screenshots, and manage customer project enquiries.
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#1D4ED8] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {signingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign in with Google</span>
              )}
            </button>

            <button
              type="button"
              onClick={onBackToStore}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-sm font-medium text-slate-700 hover:text-slate-900 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Public Store</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!isVerifiedOwner) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16 sm:py-24">
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-red-200 shadow-sm space-y-5">
          <h1 className="font-display text-2xl font-bold text-slate-900">Access Restricted</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            You are signed in as <span className="text-slate-900 font-semibold">{user.email}</span>. Only the verified store owner account can access the Owner Admin Dashboard.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-sm text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Return to Store
            </button>
          </div>
        </div>
      </section>
    );
  }

  const publishedCount = apps.filter((a) => a.published).length;
  const featuredCount = apps.filter((a) => a.featured).length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'new').length;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#1D4ED8] font-semibold">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Store</span>
            </button>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-500 font-normal truncate">{user.email}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Owner Admin Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {!showForm && (
            <button
              type="button"
              onClick={openCreateForm}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#1E40AF] shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add New App</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:text-slate-900 inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200">
          <p className="text-xs text-slate-500 font-medium">Total Apps</p>
          <p className="text-2xl font-bold text-slate-900 font-mono-tabular mt-1">{apps.length}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200">
          <p className="text-xs text-slate-500 font-medium">Published Live</p>
          <p className="text-2xl font-bold text-[#1D4ED8] font-mono-tabular mt-1">{publishedCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200">
          <p className="text-xs text-slate-500 font-medium">Featured Apps</p>
          <p className="text-2xl font-bold text-slate-900 font-mono-tabular mt-1">{featuredCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200">
          <p className="text-xs text-slate-500 font-medium">New Enquiries</p>
          <p className="text-2xl font-bold text-[#059669] font-mono-tabular mt-1">{newEnquiriesCount}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('apps')}
          className={`min-h-[44px] px-4 py-2 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'apps'
              ? 'border-[#1D4ED8] text-[#1D4ED8]'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Manage Apps ({apps.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('enquiries')}
          className={`min-h-[44px] px-4 py-2 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'enquiries'
              ? 'border-[#1D4ED8] text-[#1D4ED8]'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Project Enquiries ({enquiries.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('guide')}
          className={`min-h-[44px] px-4 py-2 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
            activeTab === 'guide'
              ? 'border-[#1D4ED8] text-[#1D4ED8]'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Phone Guide</span>
        </button>
      </div>

      {dataError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {dataError}
        </div>
      )}

      {/* TAB 1: APPS MANAGER */}
      {activeTab === 'apps' && (
        <div className="space-y-8">
          {showForm && (
            <form
              onSubmit={handleSaveApp}
              className="p-5 sm:p-8 rounded-2xl bg-white border border-blue-200 shadow-sm space-y-6"
            >
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {editingAppId ? 'Edit Application' : 'Publish New Android App'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingAppId(null);
                  }}
                  aria-label="Close app form"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="app-name" className="block text-sm font-semibold text-slate-800">
                    App Name *
                  </label>
                  <input
                    id="app-name"
                    type="text"
                    required
                    maxLength={APP_LIMITS.nameMax}
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Auwal Shop Manager"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="app-category" className="block text-sm font-semibold text-slate-800">
                    Category *
                  </label>
                  <select
                    id="app-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value as AppCategory }))
                    }
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
                  >
                    {APP_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="app-version" className="block text-sm font-semibold text-slate-800">
                    Version *
                  </label>
                  <input
                    id="app-version"
                    type="text"
                    required
                    maxLength={APP_LIMITS.versionMax}
                    value={form.version}
                    onChange={(e) => setForm((p) => ({ ...p, version: e.target.value }))}
                    placeholder="e.g. 1.0.0"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="app-size" className="block text-sm font-semibold text-slate-800">
                    File Size *
                  </label>
                  <input
                    id="app-size"
                    type="text"
                    required
                    maxLength={APP_LIMITS.fileSizeMax}
                    value={form.fileSize}
                    onChange={(e) => setForm((p) => ({ ...p, fileSize: e.target.value }))}
                    placeholder="e.g. 14.2 MB (auto-fills on APK upload)"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="app-developer" className="block text-sm font-semibold text-slate-800">
                    Developer Name *
                  </label>
                  <input
                    id="app-developer"
                    type="text"
                    required
                    maxLength={APP_LIMITS.developerMax}
                    value={form.developer}
                    onChange={(e) => setForm((p) => ({ ...p, developer: e.target.value }))}
                    placeholder="e.g. AK AUWAL"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="app-short-desc" className="block text-sm font-semibold text-slate-800">
                  Short Description (shown on app card) *
                </label>
                <input
                  id="app-short-desc"
                  type="text"
                  required
                  maxLength={APP_LIMITS.shortDescriptionMax}
                  value={form.shortDescription}
                  onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
                  placeholder="A brief one-line summary of what this app does..."
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#1D4ED8]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="app-desc" className="block text-sm font-semibold text-slate-800">
                  Full Description *
                </label>
                <textarea
                  id="app-desc"
                  rows={4}
                  required
                  maxLength={APP_LIMITS.descriptionMax}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Explain key features, Android requirements, and how to use the app..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#1D4ED8] resize-y"
                />
              </div>

              {/* Icon Upload or URL */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <AppIcon src={form.iconUrl} name={form.name || 'AK'} sizeClass="w-12 h-12" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">App Icon</p>
                      <p className="text-xs text-slate-500">PNG, JPG, or WebP (max 5 MB)</p>
                    </div>
                  </div>

                  <label className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-[#1D4ED8] hover:border-[#1D4ED8] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap">
                    {uploadingField === 'icon' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>{uploadingField === 'icon' ? 'Uploading...' : 'Upload Icon'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) => void handleFileUpload(e, 'icon')}
                    />
                  </label>
                </div>

                <input
                  type="text"
                  maxLength={APP_LIMITS.urlMax}
                  value={form.iconUrl}
                  onChange={(e) => setForm((p) => ({ ...p, iconUrl: e.target.value }))}
                  placeholder="Or paste an image URL (https://...)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              {/* APK Upload or URL */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                      <FileArchive className="w-5 h-5 text-[#1D4ED8]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Android APK File or Download Link *</p>
                      <p className="text-xs text-slate-500">
                        Upload .apk from your phone (up to 100 MB) or paste an external APK URL
                      </p>
                    </div>
                  </div>

                  <label className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E40AF] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap">
                    {uploadingField === 'apk' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>{uploadingField === 'apk' ? 'Uploading APK...' : 'Upload .APK'}</span>
                    <input
                      type="file"
                      accept=".apk,application/vnd.android.package-archive"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) => void handleFileUpload(e, 'apk')}
                    />
                  </label>
                </div>

                <input
                  type="text"
                  required
                  maxLength={APP_LIMITS.urlMax}
                  value={form.apkUrl}
                  onChange={(e) => setForm((p) => ({ ...p, apkUrl: e.target.value }))}
                  placeholder="Uploaded /uploads/apks/... path or direct APK URL (https://...)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 font-mono-tabular focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              {/* Screenshots Upload & URLs */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Screenshots ({form.screenshots.length}/{APP_LIMITS.screenshotsMax})
                    </p>
                    <p className="text-xs text-slate-500">
                      Upload phone screenshots or paste image URLs
                    </p>
                  </div>

                  <label className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:border-[#1D4ED8] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap">
                    {uploadingField === 'screenshot' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ImagePlus className="w-4 h-4 text-[#1D4ED8]" />
                    )}
                    <span>
                      {uploadingField === 'screenshot' ? 'Uploading...' : 'Upload Screenshots'}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) => void handleFileUpload(e, 'screenshot')}
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={screenshotUrlInput}
                    onChange={(e) => setScreenshotUrlInput(e.target.value)}
                    placeholder="Or paste screenshot URL (https://...)"
                    className="flex-1 min-h-[42px] px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#1D4ED8]"
                  />
                  <button
                    type="button"
                    onClick={handleAddScreenshotUrl}
                    className="min-h-[42px] px-4 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:border-[#1D4ED8] cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                {form.screenshots.length > 0 && (
                  <div className="flex gap-3 overflow-x-auto pt-2">
                    {form.screenshots.map((shot, idx) => (
                      <div key={`${shot}-${idx}`} className="relative shrink-0 w-24 aspect-[9/16] rounded-lg overflow-hidden border border-slate-200 bg-white">
                        <img
                          src={shot}
                          alt={`Screenshot ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              screenshots: prev.screenshots.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove screenshot"
                          className="absolute top-1 right-1 w-7 h-7 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-red-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Toggles */}
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-8">
                <label className="inline-flex items-center gap-3 min-h-[44px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                    className="w-5 h-5 accent-[#1D4ED8] rounded"
                  />
                  <span className="text-sm font-medium text-slate-800">Published (visible to visitors)</span>
                </label>

                <label className="inline-flex items-center gap-3 min-h-[44px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                    className="w-5 h-5 accent-[#1D4ED8] rounded"
                  />
                  <span className="text-sm font-medium text-slate-800">Featured App</span>
                </label>
              </div>

              {formFeedback && (
                <div
                  role="alert"
                  className={`p-3.5 rounded-xl border text-sm flex items-center gap-2 ${
                    formFeedback.type === 'error'
                      ? 'bg-red-50 border-red-200 text-red-700'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  }`}
                >
                  {formFeedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  <span>{formFeedback.text}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingApp || uploadingField !== null}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1D4ED8] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingApp && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingAppId ? 'Save Changes' : 'Publish Application'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingAppId(null);
                  }}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-slate-100 border border-slate-200 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Apps List */}
          {loadingData ? (
            <div className="py-12 flex items-center justify-center gap-3 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
              <span>Loading your applications...</span>
            </div>
          ) : apps.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-4">
              <p className="text-base font-bold text-slate-900">No Apps Added Yet</p>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Tap &ldquo;Add New App&rdquo; above to upload your first Android APK, icon, and screenshots directly from your phone or computer.
              </p>
              <button
                type="button"
                onClick={openCreateForm}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                Add First App
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {apps.map((app) => (
                <div
                  key={app.id}
                  className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <AppIcon src={app.iconUrl} name={app.name} sizeClass="w-12 h-12" />
                    <div className="min-w-0 space-y-1">
                      <p className="font-display text-base font-bold text-slate-900 truncate">
                        {app.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        <span>{app.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">v{app.version}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{app.fileSize}</span>
                        <span aria-hidden="true">·</span>
                        <span className={app.published ? 'text-[#059669] font-medium' : 'text-slate-400'}>
                          {app.published ? 'Published' : 'Draft'}
                        </span>
                        {app.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#1D4ED8] font-medium">Featured</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleToggleField(app, 'published')}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {app.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{app.published ? 'Unpublish' : 'Publish'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleToggleField(app, 'featured')}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${app.featured ? 'text-amber-500 fill-amber-500' : ''}`}
                      />
                      <span>{app.featured ? 'Unfeature' : 'Feature'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditForm(app)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteAppId === app.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleDeleteApp(app.id)}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteAppId(null)}
                          className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-slate-100 text-xs text-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteAppId(app.id)}
                        aria-label={`Delete ${app.name}`}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-100 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CUSTOMER ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="space-y-4">
          {loadingData ? (
            <div className="py-12 flex items-center justify-center gap-3 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
              <span>Loading customer enquiries...</span>
            </div>
          ) : enquiries.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
              <p className="text-base font-bold text-slate-900">No Customer Enquiries Yet</p>
              <p className="text-sm text-slate-600">
                When visitors submit the Project Request Form, their app ideas and WhatsApp contacts will appear here privately.
              </p>
            </div>
          ) : (
            enquiries.map((enq) => {
              const replyDigits = sanitizeWhatsAppPhone(enq.whatsappPhone);
              const replyUrl = `https://wa.me/${replyDigits}?text=${encodeURIComponent(
                `Hello ${enq.fullName}, thank you for contacting AK AUWAL APP STORE regarding your ${enq.appType} project. Let's discuss your requirements.`,
              )}`;

              return (
                <div
                  key={enq.id}
                  className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {enq.fullName}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 mt-0.5">
                        <span className="text-[#1D4ED8] font-medium">{enq.appType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{enq.whatsappPhone}</span>
                        {enq.estimatedBudget && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Budget: {enq.estimatedBudget}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {new Date(enq.createdAtMs).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Status for ${enq.fullName}`}
                        value={enq.status}
                        onChange={(e) =>
                          void handleEnquiryStatusChange(enq.id, e.target.value as EnquiryStatus)
                        }
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#1D4ED8]"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="archived">Archived</option>
                      </select>

                      <a
                        href={replyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#1E40AF] whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Reply on WhatsApp</span>
                      </a>

                      {confirmDeleteEnqId === enq.id ? (
                        <button
                          type="button"
                          onClick={() => void handleDeleteEnquiry(enq.id)}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteEnqId(enq.id)}
                          aria-label={`Delete enquiry from ${enq.fullName}`}
                          className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {enq.ideaDescription}
                  </p>

                  {enq.additionalRequirements && (
                    <p className="text-xs text-slate-500 border-t border-slate-100 pt-3">
                      <span className="font-semibold text-slate-700">Additional notes: </span>
                      {enq.additionalRequirements}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: ANDROID PHONE OWNER GUIDE */}
      {activeTab === 'guide' && (
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 space-y-6 max-w-3xl">
          <div className="space-y-2">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              How to Manage AK AUWAL APP STORE Using Your Android Phone
            </h2>
            <p className="text-sm text-slate-600">
              You never need to edit code or use a laptop to publish, update, or remove Android apps.
            </p>
          </div>

          <ol className="space-y-5 text-sm text-slate-700 leading-relaxed list-decimal pl-5">
            <li>
              <span className="font-semibold text-slate-900">Sign In Securely: </span>
              Open the website on Chrome on your Android phone, tap the menu button at the top right, tap <span className="text-[#1D4ED8] font-medium">Owner Admin Dashboard</span>, and sign in with your Google account ({OWNER_EMAIL}).
            </li>
            <li>
              <span className="font-semibold text-slate-900">Add a New App &amp; APK: </span>
              Tap <span className="text-[#1D4ED8] font-medium">Add New App</span>. Fill in the app name, category, version (e.g. 1.0.0), and descriptions. Tap <span className="text-[#1D4ED8] font-medium">Upload .APK</span> to select an APK from your phone&apos;s Downloads/Files folder (the file size fills in automatically), or paste a permanent direct APK link (such as a GitHub Releases or cloud download link).
            </li>
            <li>
              <span className="font-semibold text-slate-900">Upload Icon &amp; Screenshots: </span>
              Tap <span className="text-[#1D4ED8] font-medium">Upload Icon</span> or <span className="text-[#1D4ED8] font-medium">Upload Screenshots</span> to pick images straight from your Android photo gallery.
            </li>
            <li>
              <span className="font-semibold text-slate-900">Edit, Feature, or Delete Anytime: </span>
              In the <span className="text-[#1D4ED8] font-medium">Manage Apps</span> list, tap <span className="text-slate-900 font-medium">Edit</span> to release a new version, <span className="text-slate-900 font-medium">Feature</span> to highlight an app near the top of the store, <span className="text-slate-900 font-medium">Unpublish</span> to hide it temporarily, or <span className="text-slate-900 font-medium">Delete</span> to remove it.
            </li>
            <li>
              <span className="font-semibold text-slate-900">Reply to Customers: </span>
              Open the <span className="text-[#1D4ED8] font-medium">Project Enquiries</span> tab to see new custom app requests and tap <span className="text-slate-900 font-medium">Reply on WhatsApp</span> to message the customer immediately.
            </li>
          </ol>
        </div>
      )}
    </section>
  );
}
