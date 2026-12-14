import React, { useEffect, useState } from 'react';
import { CalendarDays, Clock, Loader2, LogIn, MapPin, XCircle } from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  formatDateDisplay,
  formatTimeSlotDisplay,
  localizeCityName,
  localizeDepartmentName,
  localizeDoctorName,
  localizeHospitalName,
} from '../data/hospitals';
import { useLanguage } from '../i18n/LanguageContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  cancelSupabaseAppointment,
  fetchSupabaseAppointments,
} from '../services/supabaseBookingService';
import { Appointment, AppointmentStatus, LocalizedText, UserProfile } from '../types';

interface AppointmentsViewProps {
  user: UserProfile | null;
  authReady: boolean;
  onSignIn: () => Promise<void>;
  onBrowseHospitals: () => void;
}

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  confirmed: 'text-[#0F766E]',
  cancelled: 'text-[#B91C1C]',
  completed: 'text-[#4E6562]',
};

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({
  user,
  authReady,
  onSignIn,
  onBrowseHospitals,
}) => {
  const { lang, t } = useLanguage();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<LocalizedText | null>(null);
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const uid = user?.uid;

  useEffect(() => {
    if (!authReady) return;
    if (!uid) {
      setAppointments([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    let unsubFirestore: (() => void) | undefined;

    const loadAppointments = async () => {
      setLoading(true);
      setNotice(null);

      // 1. Try Supabase first
      const supaRes = await fetchSupabaseAppointments(uid);
      if (cancelled) return;

      if (supaRes.source === 'supabase' && supaRes.data.length > 0) {
        setAppointments(supaRes.data);
        setLoading(false);
        return;
      }

      if (supaRes.notice) {
        setNotice(supaRes.notice);
      }

      // 2. Fallback / complement from Firestore so saved Google bookings always appear
      const path = 'appointments';
      const q = query(
        collection(db, path),
        where('userId', '==', uid),
        orderBy('date', 'asc'),
        limit(50)
      );

      unsubFirestore = onSnapshot(
        q,
        (snap) => {
          const rows: Appointment[] = snap.docs.map((d) => ({
            ...(d.data() as Appointment),
            source: 'firestore',
          }));
          setAppointments(rows);
          setLoading(false);
        },
        (err) => {
          setLoading(false);
          handleFirestoreError(err, OperationType.LIST, path);
        }
      );
    };

    loadAppointments();

    return () => {
      cancelled = true;
      if (unsubFirestore) unsubFirestore();
    };
  }, [authReady, uid]);

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    const apt = cancelTarget;
    const reason =
      cancelReason.trim() ||
      (lang === 'ar' ? 'تم الإلغاء من قِبل المريض' : 'Cancelled by patient');

    setCancellingId(apt.id);
    setCancelTarget(null);
    setCancelReason('');

    try {
      if (apt.source === 'supabase') {
        const res = await cancelSupabaseAppointment(apt.id, apt.slotId, reason);
        if (res.data) {
          setAppointments((prev) =>
            prev.map((row) =>
              row.id === apt.id ? { ...row, status: 'cancelled', cancelReason: reason } : row
            )
          );
        } else if (res.notice) {
          setNotice(res.notice);
        }
      } else {
        const path = `appointments/${apt.id}`;
        await updateDoc(doc(db, 'appointments', apt.id), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `appointments/${apt.id}`);
    } finally {
      setCancellingId(null);
    }
  };

  if (!user) {
    return (
      <section className="mx-auto max-w-xl rounded-3xl bg-white border border-[#DCE7E4] p-8 sm:p-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F4F1] text-[#0F766E]">
          <CalendarDays className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-[#0F2624]">{t.appointments.signedOutTitle}</h2>
        <p className="mt-2 text-sm text-[#4E6562] leading-relaxed">
          {t.appointments.signedOutSubtitle}
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="mt-6 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0B5D57] transition-colors cursor-pointer"
        >
          <LogIn className="w-4 h-4 shrink-0" />
          <span>{t.auth.signInGoogleFull}</span>
        </button>
      </section>
    );
  }

  const statusLabels: Record<AppointmentStatus, string> = {
    confirmed: t.status.confirmed,
    cancelled: t.status.cancelled,
    completed: t.status.completed,
  };

  const filtered = appointments.filter((a) =>
    filter === 'all' ? true : a.status === filter
  );

  return (
    <section className="space-y-6">
      {notice && (
        <div className="rounded-2xl bg-[#FEF3C7]/70 border border-[#F59E0B]/30 px-4 py-3 text-xs sm:text-sm text-[#92400E] text-start">
          {notice[lang]}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-start">
          <h2 className="text-2xl font-bold text-[#0F2624]">{t.appointments.title}</h2>
          <p className="mt-1 text-sm text-[#4E6562] tabular-nums">
            {t.appointments.totalPrefix} {appointments.length}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl bg-[#ECF2F0] p-1 self-start">
          {(
            [
              { id: 'all', label: t.status.all },
              { id: 'confirmed', label: t.status.confirmedPlural },
              { id: 'cancelled', label: t.status.cancelledPlural },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-[#0F2624] shadow-xs'
                  : 'text-[#4E6562] hover:text-[#0F2624]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl bg-white border border-[#DCE7E4] p-10 flex items-center justify-center gap-2 text-sm text-[#4E6562]">
          <Loader2 className="w-4 h-4 animate-spin text-[#0F766E]" />
          <span>{t.appointments.loading}</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#DCE7E4] p-10 text-center">
          <h3 className="text-lg font-bold text-[#0F2624]">{t.appointments.emptyTitle}</h3>
          <p className="mt-1.5 text-sm text-[#4E6562]">{t.appointments.emptySubtitle}</p>
          <button
            type="button"
            onClick={onBrowseHospitals}
            className="mt-5 min-h-[44px] rounded-xl bg-[#0F766E] px-6 text-sm font-semibold text-white hover:bg-[#0B5D57] transition-colors cursor-pointer"
          >
            {t.appointments.browseButton}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((apt) => {
            const displayHospital =
              lang === 'en' && apt.hospitalNameEn
                ? apt.hospitalNameEn
                : localizeHospitalName(apt.hospitalName, apt.hospitalId, lang);
            const displayCity =
              lang === 'en' && apt.cityEn
                ? apt.cityEn
                : localizeCityName(apt.city, apt.hospitalId, lang);
            const displayDept =
              lang === 'en' && apt.departmentEn
                ? apt.departmentEn
                : localizeDepartmentName(apt.department, lang);
            const displayDoctor =
              lang === 'en' && apt.doctorNameEn
                ? apt.doctorNameEn
                : localizeDoctorName(apt.doctorName, lang);

            return (
              <article
                key={apt.id}
                className="rounded-3xl bg-white border border-[#DCE7E4] p-5 flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-start min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4E6562]">
                      <span className={`font-bold ${STATUS_COLORS[apt.status]}`}>
                        {statusLabels[apt.status]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{displayDept}</span>
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-[#0F2624]">{displayDoctor}</h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-[#4E6562]">
                      <MapPin className="w-4 h-4 text-[#0F766E] shrink-0" />
                      <span className="truncate">
                        {displayHospital} — {displayCity}
                      </span>
                    </p>
                  </div>

                  <div className="text-end shrink-0">
                    <div className="text-xs text-[#4E6562]">{t.appointments.feeLabel}</div>
                    <div className="text-base font-bold text-[#0F2624] tabular-nums whitespace-nowrap">
                      {apt.fee} {t.hospitals.currency}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[#ECF2F0] text-sm text-[#0F2624] tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-[#0F766E]" />
                    {formatDateDisplay(apt.date, lang)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#0F766E]" />
                    {formatTimeSlotDisplay(apt.timeSlot, lang)}
                  </span>
                </div>

                {apt.notes && (
                  <p className="text-xs text-[#4E6562] bg-[#F6F9F8] rounded-xl p-3 text-start">
                    {t.appointments.notesPrefix} {apt.notes}
                  </p>
                )}

                {apt.cancelReason && apt.status === 'cancelled' && (
                  <p className="text-xs text-[#B91C1C] bg-[#FEE2E2]/40 rounded-xl p-3 text-start">
                    {lang === 'ar' ? 'سبب الإلغاء:' : 'Cancel reason:'} {apt.cancelReason}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-xs text-[#4E6562] text-start">
                    {t.appointments.patientPrefix} {apt.patientName} ·{' '}
                    <span dir="ltr" className="tabular-nums">
                      {apt.patientPhone}
                    </span>
                  </span>
                  {apt.status === 'confirmed' && (
                    <button
                      type="button"
                      disabled={cancellingId === apt.id}
                      onClick={() => setCancelTarget(apt)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]/60 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>
                        {cancellingId === apt.id
                          ? t.appointments.cancelling
                          : t.appointments.cancelButton}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Cancel Reason Modal */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2624]/45 backdrop-blur-xs p-4"
          onClick={() => setCancelTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-[#DCE7E4] p-6 shadow-xl space-y-4 text-start"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#0F2624]">
              {lang === 'ar' ? 'تأكيد إلغاء الموعد' : 'Confirm Cancellation'}
            </h3>
            <p className="text-sm text-[#4E6562]">
              {lang === 'ar'
                ? 'يمكنك كتابة سبب الإلغاء (اختياري) وسيتم تحرير الموعد ليصبح متاحاً مجدداً.'
                : 'Optionally share a reason for cancelling. The time slot will become available again.'}
            </p>
            <textarea
              rows={2}
              maxLength={300}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder={
                lang === 'ar' ? 'مثال: ظروف طارئة، تغيير الموعد...' : 'e.g., Schedule conflict...'
              }
              className="w-full rounded-xl border border-[#DCE7E4] bg-[#F6F9F8] p-3 text-sm text-[#0F2624] focus:border-[#0F766E] focus:bg-white focus:outline-none resize-none"
            />
            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCancelTarget(null);
                  setCancelReason('');
                }}
                className="min-h-[42px] px-4 rounded-xl border border-[#DCE7E4] text-sm font-medium text-[#0F2624] hover:bg-[#ECF2F0] cursor-pointer"
              >
                {lang === 'ar' ? 'تراجع' : 'Keep Booking'}
              </button>
              <button
                type="button"
                onClick={confirmCancel}
                className="min-h-[42px] px-5 rounded-xl bg-[#B91C1C] text-sm font-semibold text-white hover:bg-[#991B1B] cursor-pointer"
              >
                {t.appointments.cancelButton}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
