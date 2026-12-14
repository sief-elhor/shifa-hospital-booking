import React, { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock, Shield, Users, XCircle } from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  formatDateDisplay,
  formatTimeSlotDisplay,
  localizeDepartmentName,
  localizeDoctorName,
  localizeHospitalName,
} from '../data/hospitals';
import { useLanguage } from '../i18n/LanguageContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Appointment, AppointmentStatus, UserProfile } from '../types';

interface AdminViewProps {
  user: UserProfile;
}

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  confirmed: 'text-[#0F766E] dark:text-[#5EEAD4]',
  completed: 'text-[#4E6562] dark:text-[#9AB2AF]',
  cancelled: 'text-[#B91C1C] dark:text-[#FCA5A5]',
};

export const AdminView: React.FC<AdminViewProps> = ({ user }) => {
  const { lang, t } = useLanguage();
  const [subTab, setSubTab] = useState<'appointments' | 'users'>('appointments');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (user.role !== 'admin') return;

    const aptQuery = query(
      collection(db, 'appointments'),
      orderBy('date', 'asc'),
      limit(100)
    );
    const unsubApts = onSnapshot(
      aptQuery,
      (snap) => {
        setAppointments(snap.docs.map((d) => d.data() as Appointment));
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'appointments');
      }
    );

    const usersQuery = query(collection(db, 'users'), limit(100));
    const unsubUsers = onSnapshot(
      usersQuery,
      (snap) => {
        setUsersList(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              uid: String(data.uid ?? d.id),
              displayName: String(data.displayName ?? t.auth.defaultUserName),
              email: String(data.email ?? ''),
              photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
              phone: typeof data.phone === 'string' ? data.phone : undefined,
              role: data.role === 'admin' ? 'admin' : 'user',
            };
          })
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'users');
      }
    );

    return () => {
      unsubApts();
      unsubUsers();
    };
  }, [user.role, t.auth.defaultUserName]);

  const handleStatusChange = async (aptId: string, nextStatus: AppointmentStatus) => {
    setUpdatingId(aptId);
    const path = `appointments/${aptId}`;
    try {
      await updateDoc(doc(db, 'appointments', aptId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setUpdatingId(null);
    }
  };

  if (user.role !== 'admin') {
    return null;
  }

  const statusLabels: Record<AppointmentStatus, string> = {
    confirmed: t.status.confirmed,
    completed: t.status.completed,
    cancelled: t.status.cancelled,
  };

  const confirmedCount = appointments.filter((a) => a.status === 'confirmed').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;
  const filteredAppointments = appointments.filter((a) =>
    statusFilter === 'all' ? true : a.status === statusFilter
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="text-start">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
            <Shield className="w-4 h-4 shrink-0" />
            <span>{t.admin.kicker}</span>
          </div>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold text-[#0F2624] dark:text-[#ECF4F3]">{t.admin.title}</h1>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl bg-[#ECF2F0] dark:bg-[#1A2B29] p-1 self-start">
          <button
            type="button"
            onClick={() => setSubTab('appointments')}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'appointments'
                ? 'bg-white dark:bg-[#121E1D] text-[#0F2624] dark:text-[#ECF4F3] shadow-xs'
                : 'text-[#4E6562] dark:text-[#9AB2AF] hover:text-[#0F2624] dark:hover:text-[#ECF4F3]'
            }`}
          >
            <CalendarDays className="w-4 h-4 shrink-0" />
            <span>{t.admin.tabAppointments}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('users')}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'users'
                ? 'bg-white dark:bg-[#121E1D] text-[#0F2624] dark:text-[#ECF4F3] shadow-xs'
                : 'text-[#4E6562] dark:text-[#9AB2AF] hover:text-[#0F2624] dark:hover:text-[#ECF4F3]'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>{t.admin.tabUsers}</span>
          </button>
        </div>
      </div>

      {/* Summary metrics strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-y border-[#DCE7E4] dark:border-[#243836] py-5 text-start">
        <div>
          <div className="text-2xl font-bold text-[#0F2624] dark:text-[#ECF4F3] tabular-nums">
            {appointments.length}
          </div>
          <div className="mt-0.5 text-xs text-[#4E6562] dark:text-[#9AB2AF]">{t.admin.statTotal}</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-[#0F766E] dark:text-[#5EEAD4] tabular-nums">{confirmedCount}</div>
          <div className="mt-0.5 text-xs text-[#4E6562] dark:text-[#9AB2AF]">{t.admin.statConfirmed}</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-[#0F2624] dark:text-[#ECF4F3] tabular-nums">{completedCount}</div>
          <div className="mt-0.5 text-xs text-[#4E6562] dark:text-[#9AB2AF]">{t.admin.statCompleted}</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-[#0F2624] dark:text-[#ECF4F3] tabular-nums">{usersList.length}</div>
          <div className="mt-0.5 text-xs text-[#4E6562] dark:text-[#9AB2AF]">{t.admin.statUsers}</div>
        </div>
      </div>

      {subTab === 'appointments' ? (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: t.status.all },
                { id: 'confirmed', label: t.status.confirmed },
                { id: 'completed', label: t.status.completed },
                { id: 'cancelled', label: t.status.cancelled },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === f.id
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-white dark:bg-[#121E1D] text-[#0F2624] dark:text-[#ECF4F3] border-[#DCE7E4] dark:border-[#243836] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] p-10 text-center text-sm text-[#4E6562] dark:text-[#9AB2AF]">
              {t.admin.loading}
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] p-10 text-center text-sm text-[#4E6562] dark:text-[#9AB2AF]">
              {t.admin.empty}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredAppointments.map((apt) => (
                <article
                  key={apt.id}
                  className="rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] p-5 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-start min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4E6562] dark:text-[#9AB2AF]">
                        <span className={`font-bold ${STATUS_COLORS[apt.status]}`}>
                          {statusLabels[apt.status]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{localizeDepartmentName(apt.department, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{localizeHospitalName(apt.hospitalName, apt.hospitalId, lang)}</span>
                      </div>
                      <h3 className="mt-1 text-base font-bold text-[#0F2624] dark:text-[#ECF4F3]">
                        {apt.patientName}
                      </h3>
                      <p className="text-xs text-[#4E6562] dark:text-[#9AB2AF]">
                        {t.admin.doctorPrefix} {localizeDoctorName(apt.doctorName, lang)} ·{' '}
                        <span dir="ltr" className="tabular-nums">
                          {apt.patientPhone}
                        </span>
                      </p>
                    </div>
                    <div className="text-sm font-bold text-[#0F2624] dark:text-[#ECF4F3] tabular-nums shrink-0 whitespace-nowrap">
                      {apt.fee} {t.hospitals.currency}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#0F2624] dark:text-[#ECF4F3] tabular-nums pt-2 border-t border-[#ECF2F0] dark:border-[#1E302E]">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#5EEAD4]" />
                      {formatDateDisplay(apt.date, lang)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#5EEAD4]" />
                      {formatTimeSlotDisplay(apt.timeSlot, lang)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {apt.status !== 'completed' && (
                      <button
                        type="button"
                        disabled={updatingId === apt.id}
                        onClick={() => handleStatusChange(apt.id, 'completed')}
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-xl bg-[#E6F4F1] dark:bg-[#13312E] px-3 py-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4] hover:bg-[#0F766E] hover:text-white transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.admin.markCompleted}</span>
                      </button>
                    )}
                    {apt.status !== 'confirmed' && (
                      <button
                        type="button"
                        disabled={updatingId === apt.id}
                        onClick={() => handleStatusChange(apt.id, 'confirmed')}
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-xl border border-[#DCE7E4] dark:border-[#243836] px-3 py-1.5 text-xs font-semibold text-[#0F2624] dark:text-[#ECF4F3] hover:bg-[#ECF2F0] dark:hover:bg-[#1A2B29] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <span>{t.admin.reconfirm}</span>
                      </button>
                    )}
                    {apt.status !== 'cancelled' && (
                      <button
                        type="button"
                        disabled={updatingId === apt.id}
                        onClick={() => handleStatusChange(apt.id, 'cancelled')}
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#450A0A]/60 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.admin.cancel}</span>
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836]">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-[#ECF2F0] dark:border-[#1E302E] text-xs text-[#4E6562] dark:text-[#9AB2AF]">
              <tr>
                <th className="px-5 py-3.5 font-semibold text-start">{t.admin.tableName}</th>
                <th className="px-5 py-3.5 font-semibold text-start">{t.admin.tableEmail}</th>
                <th className="px-5 py-3.5 font-semibold text-start">{t.admin.tablePhone}</th>
                <th className="px-5 py-3.5 font-semibold text-start">{t.admin.tableRole}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECF2F0] dark:divide-[#1E302E]">
              {usersList.map((u) => (
                <tr key={u.uid} className="hover:bg-[#F6F9F8] dark:bg-[#0B1413]/60 dark:bg-[#0E1918]/70">
                  <td className="px-5 py-3.5 font-medium text-[#0F2624] dark:text-[#ECF4F3] whitespace-nowrap text-start">
                    {u.displayName}
                  </td>
                  <td
                    className={`px-5 py-3.5 text-[#4E6562] dark:text-[#9AB2AF] whitespace-nowrap ${
                      lang === 'ar' ? 'text-right' : 'text-left'
                    }`}
                    dir="ltr"
                  >
                    {u.email}
                  </td>
                  <td
                    className={`px-5 py-3.5 text-[#4E6562] dark:text-[#9AB2AF] tabular-nums whitespace-nowrap ${
                      lang === 'ar' ? 'text-right' : 'text-left'
                    }`}
                    dir="ltr"
                  >
                    {u.phone || '—'}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-start">
                    <span
                      className={`text-xs font-bold ${
                        u.role === 'admin' ? 'text-[#0F766E] dark:text-[#5EEAD4]' : 'text-[#4E6562] dark:text-[#9AB2AF]'
                      }`}
                    >
                      {u.role === 'admin' ? t.auth.roleAdmin : t.auth.roleUser}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
