import React, { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  Building2,
  CalendarDays,
  Globe,
  Home,
  Loader2,
  LogIn,
  Moon,
  Search,
  Shield,
  Sun,
  User,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AdminView } from './components/AdminView';
import { AppointmentsView } from './components/AppointmentsView';
import { BookingModal } from './components/BookingModal';
import { ChatView } from './components/ChatView';
import { HospitalCard } from './components/HospitalCard';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProfileView } from './components/ProfileView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { HERO_IMAGE_URL, HOSPITALS, SPECIALTIES } from './data/hospitals';
import { useTheme } from './context/ThemeContext';
import { useLanguage } from './i18n/LanguageContext';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './lib/firebase';
import {
  fetchHospitalsWithSpecialties,
  fetchSpecialties,
} from './services/supabaseBookingService';
import { AppTab, Hospital, LocalizedText, SpecialtyOption, UserProfile } from './types';

export default function App() {
  const { lang, dir, t, toggleLang } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [hospitals, setHospitals] = useState<Hospital[]>(HOSPITALS);
  const [specialties, setSpecialties] = useState<SpecialtyOption[]>(SPECIALTIES);
  const [hospitalsLoading, setHospitalsLoading] = useState(true);
  const [dataNotice, setDataNotice] = useState<LocalizedText | null>(null);

  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [bookingHospital, setBookingHospital] = useState<Hospital | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Load real hospitals & specialties from Supabase (with safe fallback)
  useEffect(() => {
    let cancelled = false;
    const loadCatalog = async () => {
      setHospitalsLoading(true);
      const [hospRes, specRes] = await Promise.all([
        fetchHospitalsWithSpecialties(),
        fetchSpecialties(),
      ]);
      if (cancelled) return;
      setHospitals(hospRes.data);
      setSpecialties(specRes.data);
      setDataNotice(hospRes.notice ?? null);
      setHospitalsLoading(false);
    };
    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setAuthReady(true);
        return;
      }

      const isBootstrappedAdmin =
        fbUser.emailVerified && fbUser.email === 'adidassief@gmail.com';
      const defaultRole = isBootstrappedAdmin ? 'admin' : 'user';

      const baseProfile: UserProfile = {
        uid: fbUser.uid,
        displayName: fbUser.displayName || 'Shifa User',
        email: fbUser.email || '',
        photoURL: fbUser.photoURL || undefined,
        role: defaultRole,
      };

      const userRef = doc(db, 'users', fbUser.uid);
      try {
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data();
          const resolvedRole = isBootstrappedAdmin
            ? 'admin'
            : data.role === 'admin'
            ? 'admin'
            : 'user';
          if (data.role !== resolvedRole) {
            try {
              await setDoc(
                userRef,
                {
                  uid: fbUser.uid,
                  displayName: baseProfile.displayName.slice(0, 120),
                  email: baseProfile.email.slice(0, 160),
                  photoURL: (baseProfile.photoURL ?? '').slice(0, 500),
                  phone: typeof data.phone === 'string' ? data.phone : '',
                  role: resolvedRole,
                  createdAt: data.createdAt ?? serverTimestamp(),
                  updatedAt: serverTimestamp(),
                },
                { merge: true }
              );
            } catch {
              // Rules strictly protect role updates for non-admins
            }
          }
          setUser({
            ...baseProfile,
            phone: typeof data.phone === 'string' ? data.phone : undefined,
            role: resolvedRole,
          });
        } else {
          await setDoc(userRef, {
            uid: fbUser.uid,
            displayName: baseProfile.displayName.slice(0, 120),
            email: baseProfile.email.slice(0, 160),
            photoURL: (baseProfile.photoURL ?? '').slice(0, 500),
            phone: '',
            role: defaultRole,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setUser(baseProfile);
        }
      } catch (err) {
        console.warn('User profile sync warning:', err);
        setUser(baseProfile);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(t.auth.signInError);
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await firebaseSignOut(auth);
      setActiveTab('home');
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'auth/signOut');
    }
  };

  const filteredHospitals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return hospitals.filter((h) => {
      const matchesDept =
        selectedSpecialtyId === 'all' || h.departmentIds.includes(selectedSpecialtyId);
      const matchesQuery =
        !q ||
        h.name.ar.toLowerCase().includes(q) ||
        h.name.en.toLowerCase().includes(q) ||
        h.city.ar.toLowerCase().includes(q) ||
        h.city.en.toLowerCase().includes(q) ||
        h.district.ar.toLowerCase().includes(q) ||
        h.district.en.toLowerCase().includes(q) ||
        h.departments.some(
          (d) => d.ar.toLowerCase().includes(q) || d.en.toLowerCase().includes(q)
        );
      return matchesDept && matchesQuery;
    });
  }, [hospitals, selectedSpecialtyId, searchQuery]);

  const navItems: Array<{ id: AppTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'hospitals', label: t.nav.hospitals, icon: Building2 },
    { id: 'appointments', label: t.nav.appointments, icon: CalendarDays },
    { id: 'chat', label: t.nav.chat, icon: Bot },
    ...(user?.role === 'admin'
      ? [{ id: 'admin' as AppTab, label: t.nav.admin, icon: Shield }]
      : []),
    { id: 'profile', label: t.nav.profile, icon: User },
  ];

  return (
    <div dir={dir} lang={lang} className="min-h-screen bg-[#F6F9F8] dark:bg-[#0B1413] text-[#0F2624] dark:text-[#ECF4F3] flex flex-col">
      {/* Top Bar: 3 clean zones with language toggle and primary auth action */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/90 dark:bg-[#121E1D]/90 backdrop-blur-md border-b border-[#DCE7E4] dark:border-[#243836] pt-safe">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="font-display text-xl font-bold tracking-tight text-[#0F766E] dark:text-[#5EEAD4] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brand}
          </button>

          <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#4E6562] dark:text-[#9AB2AF]">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#0F766E] dark:text-[#5EEAD4] border-[#0F766E] font-semibold'
                      : 'border-transparent hover:text-[#0F2624] dark:hover:text-[#ECF4F3]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark
                  ? lang === 'ar'
                    ? 'التبديل إلى الوضع الفاتح'
                    : 'Switch to light mode'
                  : lang === 'ar'
                  ? 'التبديل إلى الوضع الداكن'
                  : 'Switch to dark mode'
              }
              title={
                isDark
                  ? lang === 'ar'
                    ? 'الوضع الفاتح'
                    : 'Light Mode'
                  : lang === 'ar'
                  ? 'الوضع الداكن'
                  : 'Dark Mode'
              }
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-white dark:bg-[#121E1D] text-[#0F2624] dark:text-[#ECF4F3] hover:bg-[#ECF2F0] dark:hover:bg-[#1A2B29] transition-colors cursor-pointer shrink-0"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#FCD34D]" />
              ) : (
                <Moon className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4]" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleLang}
              aria-label={t.langSwitchAria}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-white dark:bg-[#121E1D] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#0F2624] dark:text-[#ECF4F3] hover:bg-[#ECF2F0] dark:hover:bg-[#1A2B29] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4] shrink-0" />
              <span>{t.langSwitchLabel}</span>
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-white dark:bg-[#121E1D] px-3 py-1.5 text-sm font-medium text-[#0F2624] dark:text-[#ECF4F3] hover:bg-[#ECF2F0] dark:hover:bg-[#1A2B29] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName}
                    referrerPolicy="no-referrer"
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <User className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4]" />
                )}
                <span className="hidden sm:inline max-w-[100px] truncate">
                  {user.displayName.split(' ')[0]}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#0B5D57] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>{t.auth.signInGoogle}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {authError && (
        <div className="mx-auto mt-3 max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
          <div className="rounded-xl bg-[#FEF3C7] dark:bg-[#422006]/40 border border-[#F59E0B]/30 px-4 py-2.5 text-xs font-medium text-[#92400E] dark:text-[#FCD34D] flex items-center justify-between gap-4">
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              className="underline cursor-pointer whitespace-nowrap"
            >
              {t.auth.close}
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 md:py-10 pb-24 md:pb-12">
        {dataNotice && (activeTab === 'home' || activeTab === 'hospitals') && (
          <div className="mb-6 rounded-2xl bg-[#FEF3C7] dark:bg-[#422006]/40/70 dark:bg-[#422006]/40 border border-[#F59E0B]/30 px-4 py-3 text-xs sm:text-sm text-[#92400E] dark:text-[#FCD34D] text-start">
            {dataNotice[lang]}
          </div>
        )}

        {activeTab === 'home' && (
          <div className="space-y-12">
            {/* Hero 2-column split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6 text-start">
                <h1 className="font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.2] text-[#0F2624] dark:text-[#ECF4F3]">
                  {t.hero.title}
                </h1>
                <p className="text-base sm:text-lg text-[#4E6562] dark:text-[#9AB2AF] leading-relaxed max-w-[54ch]">
                  {t.hero.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('hospitals')}
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0B5D57] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CalendarDays className="w-4 h-4 shrink-0" />
                    <span>{t.hero.ctaBook}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('chat')}
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-white dark:bg-[#121E1D] px-5 py-3 text-sm font-semibold text-[#0F2624] dark:text-[#ECF4F3] hover:bg-[#ECF2F0] dark:hover:bg-[#1A2B29] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Bot className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4] shrink-0" />
                    <span>{t.hero.ctaChat}</span>
                  </button>
                  <PWAInstallButton />
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[260px] lg:min-h-[380px] overflow-hidden rounded-3xl border border-[#DCE7E4] dark:border-[#243836] bg-[#ECF2F0] dark:bg-[#1A2B29]">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE_URL}
                      alt={t.hero.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E6F4F1] to-[#D4EAE5] text-[#0F766E] dark:text-[#5EEAD4]">
                      <Building2 className="w-16 h-16 opacity-60" />
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Full-width summary strip below hero */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[#DCE7E4] dark:border-[#243836] py-6 text-start">
              <div>
                <div className="text-2xl font-bold text-[#0F2624] dark:text-[#ECF4F3] tabular-nums">
                  {hospitals.length}+
                </div>
                <div className="mt-1 text-xs text-[#4E6562] dark:text-[#9AB2AF]">{t.stats.hospitalsLabel}</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#0F2624] dark:text-[#ECF4F3] tabular-nums">
                  {t.stats.doctorsValue}
                </div>
                <div className="mt-1 text-xs text-[#4E6562] dark:text-[#9AB2AF]">{t.stats.doctorsLabel}</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#0F2624] dark:text-[#ECF4F3] tabular-nums">
                  {t.stats.assistantValue}
                </div>
                <div className="mt-1 text-xs text-[#4E6562] dark:text-[#9AB2AF]">{t.stats.assistantLabel}</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#0F2624] dark:text-[#ECF4F3]">{t.stats.pwaValue}</div>
                <div className="mt-1 text-xs text-[#4E6562] dark:text-[#9AB2AF]">{t.stats.pwaLabel}</div>
              </div>
            </section>

            {/* Featured Hospitals */}
            <section className="space-y-6">
              <div className="flex items-end justify-between gap-4">
                <div className="text-start">
                  <h2 className="text-2xl font-bold text-[#0F2624] dark:text-[#ECF4F3]">{t.home.featuredTitle}</h2>
                  <p className="mt-1 text-sm text-[#4E6562] dark:text-[#9AB2AF]">{t.home.featuredSubtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('hospitals')}
                  className="text-sm font-semibold text-[#0F766E] dark:text-[#5EEAD4] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.home.viewAll}
                </button>
              </div>

              {hospitalsLoading ? (
                <div className="rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] p-10 flex items-center justify-center gap-2 text-sm text-[#4E6562] dark:text-[#9AB2AF]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0F766E] dark:text-[#5EEAD4]" />
                  <span>{lang === 'ar' ? 'جاري تحميل المستشفيات...' : 'Loading hospitals...'}</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {hospitals.slice(0, 3).map((hospital) => (
                    <HospitalCard
                      key={hospital.id}
                      hospital={hospital}
                      onBook={(h) => setBookingHospital(h)}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'hospitals' && (
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="text-start">
                <h1 className="text-2xl md:text-3xl font-bold text-[#0F2624] dark:text-[#ECF4F3]">
                  {t.hospitals.title}
                </h1>
                <p className="mt-1 text-sm text-[#4E6562] dark:text-[#9AB2AF]">{t.hospitals.subtitle}</p>
              </div>

              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-[#4E6562] dark:text-[#9AB2AF] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.hospitals.searchPlaceholder}
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-white dark:bg-[#121E1D] ps-10 pe-4 text-sm text-[#0F2624] dark:text-[#ECF4F3] text-start focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {specialties.map((spec) => {
                const active = selectedSpecialtyId === spec.id;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => setSelectedSpecialtyId(spec.id)}
                    className={`min-h-[40px] shrink-0 rounded-xl px-4 py-2 text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-white dark:bg-[#121E1D] text-[#0F2624] dark:text-[#ECF4F3] border-[#DCE7E4] dark:border-[#243836] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/50'
                    }`}
                  >
                    {spec.label[lang]}
                  </button>
                );
              })}
            </div>

            {hospitalsLoading ? (
              <div className="rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] p-10 flex items-center justify-center gap-2 text-sm text-[#4E6562] dark:text-[#9AB2AF]">
                <Loader2 className="w-4 h-4 animate-spin text-[#0F766E] dark:text-[#5EEAD4]" />
                <span>{lang === 'ar' ? 'جاري تحميل المستشفيات...' : 'Loading hospitals...'}</span>
              </div>
            ) : filteredHospitals.length === 0 ? (
              <div className="rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] p-10 text-center">
                <p className="text-base font-bold text-[#0F2624] dark:text-[#ECF4F3]">{t.hospitals.noResultsTitle}</p>
                <p className="mt-1 text-sm text-[#4E6562] dark:text-[#9AB2AF]">{t.hospitals.noResultsSubtitle}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSpecialtyId('all');
                  }}
                  className="mt-4 min-h-[42px] rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white cursor-pointer"
                >
                  {t.hospitals.resetFilters}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredHospitals.map((hospital) => (
                  <HospitalCard
                    key={hospital.id}
                    hospital={hospital}
                    onBook={(h) => setBookingHospital(h)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'appointments' && (
          <AppointmentsView
            user={user}
            authReady={authReady}
            onSignIn={handleSignIn}
            onBrowseHospitals={() => setActiveTab('hospitals')}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            user={user}
            authReady={authReady}
            onBookShortcut={() => setActiveTab('hospitals')}
          />
        )}

        {activeTab === 'admin' && user?.role === 'admin' && <AdminView user={user} />}

        {activeTab === 'profile' && (
          <ProfileView
            user={user}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onPhoneUpdated={(phone) =>
              setUser((prev) => (prev ? { ...prev, phone } : prev))
            }
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#DCE7E4] dark:border-[#243836] bg-white dark:bg-[#121E1D]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 lg:px-8 py-5 text-xs text-[#4E6562] dark:text-[#9AB2AF]">
          <span>{t.footer.brandLine}</span>
          <span>{t.footer.emergencyLine}</span>
        </div>
      </footer>

      {activeTab !== 'chat' && (
        <button
          type="button"
          onClick={() => setActiveTab('chat')}
          aria-label={t.chat.floatingAria}
          className="fixed bottom-20 md:bottom-6 end-4 md:end-6 z-40 min-h-[52px] inline-flex items-center gap-2.5 rounded-full bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0F766E]/25 hover:bg-[#0B5D57] active:scale-[0.97] transition-all cursor-pointer"
        >
          <Bot className="w-5 h-5 shrink-0" />
          <span className="whitespace-nowrap">{t.chat.floatingLabel}</span>
        </button>
      )}

      <nav
        aria-label={t.nav.mainNavAria}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#121E1D]/95 backdrop-blur-md border-t border-[#DCE7E4] dark:border-[#243836] pb-safe"
      >
        <div
          className={`grid h-16 items-center ${
            navItems.length === 6 ? 'grid-cols-6' : 'grid-cols-5'
          }`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer px-1 ${
                  active ? 'text-[#0F766E] dark:text-[#5EEAD4]' : 'text-[#4E6562] dark:text-[#9AB2AF]'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="text-[10px] sm:text-[11px] font-medium whitespace-nowrap truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {bookingHospital && (
        <BookingModal
          hospital={bookingHospital}
          user={user}
          onClose={() => setBookingHospital(null)}
          onSignIn={handleSignIn}
          onBooked={() => {
            setBookingHospital(null);
            setActiveTab('appointments');
          }}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
