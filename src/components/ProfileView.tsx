import React, { useState } from 'react';
import { LogIn, LogOut, Smartphone, User } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useLanguage } from '../i18n/LanguageContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { UserProfile } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  user: UserProfile | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onPhoneUpdated: (phone: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onSignIn,
  onSignOut,
  onPhoneUpdated,
}) => {
  const { lang, t } = useLanguage();
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSavedNotice(false);
    const cleanPhone = phone.trim().slice(0, 30);
    const path = `users/${user.uid}`;
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          phone: cleanPhone,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      onPhoneUpdated(cleanPhone);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      {/* Account Card */}
      <div className="rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] p-6 sm:p-8">
        {user ? (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 rounded-2xl object-cover border border-[#DCE7E4] dark:border-[#243836]"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E6F4F1] dark:bg-[#13312E] text-[#0F766E] dark:text-[#5EEAD4]">
                  <User className="w-8 h-8" />
                </div>
              )}
              <div className="flex-1 min-w-0 text-start">
                <h2 className="text-xl font-bold text-[#0F2624] dark:text-[#ECF4F3] truncate">{user.displayName}</h2>
                <p
                  className={`text-sm text-[#4E6562] dark:text-[#9AB2AF] truncate ${
                    lang === 'ar' ? 'text-right' : 'text-left'
                  }`}
                  dir="ltr"
                >
                  {user.email}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
                  {user.role === 'admin' ? t.auth.roleAdmin : t.auth.roleUser}
                </p>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE7E4] dark:border-[#243836] px-4 py-2 text-sm font-medium text-[#0F2624] dark:text-[#ECF4F3] hover:bg-[#ECF2F0] dark:hover:bg-[#1A2B29] transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>{t.auth.signOut}</span>
              </button>
            </div>

            <form onSubmit={handleSavePhone} className="pt-5 border-t border-[#ECF2F0] dark:border-[#1E302E] space-y-3">
              <label
                htmlFor="profile-phone"
                className="block text-sm font-semibold text-[#0F2624] dark:text-[#ECF4F3] text-start"
              >
                {t.profile.defaultPhoneLabel}
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="profile-phone"
                  type="tel"
                  dir="ltr"
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01012345678"
                  className={`flex-1 min-h-[44px] rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-[#F6F9F8] dark:bg-[#0B1413] px-4 text-sm text-[#0F2624] dark:text-[#ECF4F3] tabular-nums focus:border-[#0F766E] focus:bg-white dark:focus:bg-[#121E1D] focus:outline-none ${
                    lang === 'ar' ? 'text-right' : 'text-left'
                  }`}
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] rounded-xl bg-[#0F766E] px-6 text-sm font-semibold text-white hover:bg-[#0B5D57] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {saving ? t.profile.saving : t.profile.savePhone}
                </button>
              </div>
              {savedNotice && (
                <p className="text-xs font-medium text-[#0F766E] dark:text-[#5EEAD4] text-start">
                  {t.profile.phoneSaved}
                </p>
              )}
            </form>
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F4F1] dark:bg-[#13312E] text-[#0F766E] dark:text-[#5EEAD4]">
              <User className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#0F2624] dark:text-[#ECF4F3]">{t.profile.signedOutTitle}</h2>
            <p className="mt-2 text-sm text-[#4E6562] dark:text-[#9AB2AF] max-w-md mx-auto leading-relaxed">
              {t.profile.signedOutSubtitle}
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="mt-6 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0B5D57] transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{t.auth.signInGoogleFull}</span>
            </button>
          </div>
        )}
      </div>

      {/* Install Mobile App Card */}
      <div className="rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3 text-start">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E6F4F1] dark:bg-[#13312E] text-[#0F766E] dark:text-[#5EEAD4]">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#0F2624] dark:text-[#ECF4F3]">{t.profile.pwaTitle}</h3>
            <p className="mt-1 text-sm text-[#4E6562] dark:text-[#9AB2AF] leading-relaxed">{t.profile.pwaSubtitle}</p>
          </div>
        </div>
        <PWAInstallButton variant="card" />
      </div>
    </section>
  );
};
