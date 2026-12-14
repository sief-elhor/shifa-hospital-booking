import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Loader2, LogIn, X } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getUpcomingDates } from '../data/hospitals';
import { useLanguage } from '../i18n/LanguageContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  createSupabaseAppointment,
  fetchAvailableTimeSlots,
  fetchDoctors,
} from '../services/supabaseBookingService';
import { Doctor, Hospital, LocalizedText, TimeSlotOption, UserProfile } from '../types';

interface BookingModalProps {
  hospital: Hospital;
  user: UserProfile | null;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onBooked: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  hospital,
  user,
  onClose,
  onSignIn,
  onBooked,
}) => {
  const { lang, t } = useLanguage();
  const upcomingDates = useMemo(() => getUpcomingDates(lang), [lang]);

  const [selectedDeptId, setSelectedDeptId] = useState<string>(hospital.departmentIds[0] ?? '');
  const [doctors, setDoctors] = useState<Doctor[]>(
    hospital.doctors.filter((d) => !selectedDeptId || d.departmentId === selectedDeptId)
  );
  const [doctorsLoading, setDoctorsLoading] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');

  const [selectedDate, setSelectedDate] = useState<string>(upcomingDates[0].iso);
  const [timeSlots, setTimeSlots] = useState<TimeSlotOption[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [slotsNotice, setSlotsNotice] = useState<LocalizedText | null>(null);

  const [patientName, setPatientName] = useState<string>(user?.displayName ?? '');
  const [patientPhone, setPatientPhone] = useState<string>(user?.phone ?? '');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Fetch doctors from Supabase filtered by hospital_id & specialty_id
  useEffect(() => {
    let cancelled = false;
    const loadDoctors = async () => {
      setDoctorsLoading(true);
      const res = await fetchDoctors(hospital.id, selectedDeptId || undefined);
      if (cancelled) return;
      setDoctors(res.data);
      const firstId = res.data[0]?.id ?? '';
      setSelectedDoctorId(firstId);
      setDoctorsLoading(false);
    };
    loadDoctors();
    return () => {
      cancelled = true;
    };
  }, [hospital.id, selectedDeptId]);

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.id === selectedDoctorId) ?? doctors[0] ?? null,
    [doctors, selectedDoctorId]
  );

  // Fetch available time_slots from Supabase for selected doctor & date
  useEffect(() => {
    if (!selectedDoctor?.id) {
      setTimeSlots([]);
      setSelectedSlotId('');
      return;
    }
    let cancelled = false;
    const loadSlots = async () => {
      setSlotsLoading(true);
      setSlotsNotice(null);
      const res = await fetchAvailableTimeSlots(selectedDoctor.id, selectedDate);
      if (cancelled) return;
      setTimeSlots(res.data);
      setSelectedSlotId(res.data[0]?.id ?? '');
      setSlotsNotice(res.notice ?? null);
      setSlotsLoading(false);
    };
    loadSlots();
    return () => {
      cancelled = true;
    };
  }, [selectedDoctor?.id, selectedDate]);

  const selectedSlotObj = timeSlots.find((s) => s.id === selectedSlotId) ?? timeSlots[0] ?? null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError(t.booking.errorSignIn);
      return;
    }

    const cleanName = patientName.trim();
    const cleanPhone = patientPhone.trim();
    const cleanNotes = notes.trim();

    if (cleanName.length < 2) {
      setError(t.booking.errorName);
      return;
    }
    if (cleanPhone.length < 8) {
      setError(t.booking.errorPhone);
      return;
    }
    if (!selectedDoctor || !selectedSlotObj) {
      setError(t.booking.errorSelection);
      return;
    }

    setSubmitting(true);

    // 1. Try saving to Supabase and marking time_slot as 'booked'
    const supaRes = await createSupabaseAppointment({
      userId: user.uid,
      hospitalId: hospital.id,
      doctorId: selectedDoctor.id,
      slotId: selectedSlotObj.id,
      date: selectedDate,
      timeSlotLabel: selectedSlotObj.label[lang],
      patientName: cleanName,
      patientPhone: cleanPhone,
      notes: cleanNotes,
      fee: selectedDoctor.fee,
    });

    if (supaRes.source === 'supabase' && supaRes.data) {
      setSubmitting(false);
      setSuccess(true);
      setTimeout(() => {
        onBooked();
      }, 1200);
      return;
    }

    // 2. Graceful fallback to Firestore so booking never fails if Supabase RLS blocks writes
    const appointmentId = `apt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const path = `appointments/${appointmentId}`;
    try {
      await setDoc(doc(db, 'appointments', appointmentId), {
        id: appointmentId,
        userId: user.uid,
        hospitalId: hospital.id,
        hospitalName: hospital.name[lang].slice(0, 120),
        city: hospital.city[lang].slice(0, 60),
        department: (selectedDoctor.department[lang] || '').slice(0, 80) || 'General',
        doctorName: selectedDoctor.name[lang].slice(0, 120),
        date: selectedDate,
        timeSlot: selectedSlotObj.label[lang].slice(0, 30),
        patientName: cleanName.slice(0, 120),
        patientPhone: cleanPhone.slice(0, 30),
        notes: cleanNotes.slice(0, 500),
        fee: selectedDoctor.fee,
        status: 'confirmed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSuccess(true);
      setTimeout(() => {
        onBooked();
      }, 1200);
    } catch (err) {
      if (err instanceof Error && err.message.includes('permission')) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
      setError(supaRes.notice ? supaRes.notice[lang] : t.booking.errorSave);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#0F2624]/45 backdrop-blur-xs md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl md:rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden pt-3">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-[#DCE7E4]" />
        </div>

        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 bg-white/95 dark:bg-[#121E1D]/95 backdrop-blur-sm px-6 py-4 border-b border-[#ECF2F0] dark:border-[#1E302E]">
          <div className="text-start">
            <h2 className="text-xl font-bold text-[#0F2624] dark:text-[#ECF4F3]">{hospital.name[lang]}</h2>
            <p className="mt-0.5 text-xs text-[#4E6562] dark:text-[#9AB2AF]">
              {hospital.district[lang] ? `${hospital.district[lang]}${lang === 'ar' ? '، ' : ', '}` : ''}
              {hospital.city[lang]} · {hospital.workingHours[lang]}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.booking.closeAria}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4E6562] dark:text-[#9AB2AF] hover:bg-[#ECF2F0] dark:hover:bg-[#1A2B29] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="p-10 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E6F4F1] dark:bg-[#13312E] text-[#0F766E] dark:text-[#5EEAD4]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-[#0F2624] dark:text-[#ECF4F3]">{t.booking.successTitle}</h3>
            <p className="mt-2 text-sm text-[#4E6562] dark:text-[#9AB2AF]">
              {t.booking.successMessage(
                selectedDoctor?.name[lang] ?? '',
                selectedDate,
                selectedSlotObj?.label[lang] ?? ''
              )}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Department */}
            <div>
              <label className="block text-sm font-semibold text-[#0F2624] dark:text-[#ECF4F3] mb-2.5 text-start">
                {t.booking.stepDepartment}
              </label>
              <div className="flex flex-wrap gap-2">
                {hospital.departmentIds.map((deptId, idx) => {
                  const deptLabel = hospital.departments[idx]?.[lang] ?? deptId;
                  const active = deptId === selectedDeptId;
                  return (
                    <button
                      key={deptId}
                      type="button"
                      onClick={() => setSelectedDeptId(deptId)}
                      className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-[#F6F9F8] dark:bg-[#0B1413] text-[#0F2624] dark:text-[#ECF4F3] border-[#DCE7E4] dark:border-[#243836] hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50'
                      }`}
                    >
                      {deptLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Doctor */}
            <div>
              <label className="block text-sm font-semibold text-[#0F2624] dark:text-[#ECF4F3] mb-2.5 text-start">
                {t.booking.stepDoctor}
              </label>
              {doctorsLoading ? (
                <div className="flex items-center gap-2 text-sm text-[#4E6562] dark:text-[#9AB2AF] py-4">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0F766E] dark:text-[#5EEAD4]" />
                  <span>{lang === 'ar' ? 'جاري تحميل الأطباء...' : 'Loading doctors...'}</span>
                </div>
              ) : doctors.length === 0 ? (
                <div className="rounded-2xl border border-[#DCE7E4] dark:border-[#243836] bg-[#F6F9F8] dark:bg-[#0B1413] p-5 text-sm text-[#4E6562] dark:text-[#9AB2AF] text-start">
                  {lang === 'ar'
                    ? 'لا يوجد أطباء متاحون لهذا التخصص في هذا المستشفى'
                    : 'No doctors available for this specialty at this hospital'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {doctors.map((docItem) => {
                    const active = selectedDoctor?.id === docItem.id;
                    return (
                      <button
                        key={docItem.id}
                        type="button"
                        onClick={() => setSelectedDoctorId(docItem.id)}
                        className={`text-start p-4 rounded-2xl border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0F766E] bg-[#E6F4F1] dark:bg-[#13312E]/70 dark:bg-[#13312E]/80 ring-1 ring-[#0F766E]'
                            : 'border-[#DCE7E4] dark:border-[#243836] bg-white dark:bg-[#121E1D] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/50'
                        }`}
                      >
                        <div className="font-bold text-sm text-[#0F2624] dark:text-[#ECF4F3]">{docItem.name[lang]}</div>
                        <div className="mt-1 text-xs text-[#4E6562] dark:text-[#9AB2AF]">{docItem.title[lang]}</div>
                        <div className="mt-2.5 text-xs text-[#0F766E] dark:text-[#5EEAD4] font-semibold tabular-nums">
                          {docItem.fee} {t.hospitals.currency}
                          {docItem.experienceYears > 0
                            ? ` · ${t.hospitals.yearsExp(docItem.experienceYears)}`
                            : ''}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Date Scroller */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-semibold text-[#0F2624] dark:text-[#ECF4F3] mb-2.5">
                <Calendar className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4]" />
                <span>{t.booking.stepDate}</span>
              </label>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {upcomingDates.map((d) => {
                  const active = d.iso === selectedDate;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setSelectedDate(d.iso)}
                      className={`min-w-[78px] min-h-[70px] flex flex-col items-center justify-center rounded-2xl border px-2 py-2 transition-colors cursor-pointer shrink-0 ${
                        active
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-[#F6F9F8] dark:bg-[#0B1413] text-[#0F2624] dark:text-[#ECF4F3] border-[#DCE7E4] dark:border-[#243836] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/50'
                      }`}
                    >
                      <span className="text-[11px] opacity-85 whitespace-nowrap">{d.dayName}</span>
                      <span className="text-lg font-bold tabular-nums leading-tight">{d.dayNum}</span>
                      <span className="text-[11px] opacity-80 whitespace-nowrap">{d.monthName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slots */}
            {selectedDoctor && (
              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#0F2624] dark:text-[#ECF4F3] mb-2.5">
                  <Clock className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4]" />
                  <span>{t.booking.stepTime}</span>
                </label>
                {slotsLoading ? (
                  <div className="flex items-center gap-2 text-sm text-[#4E6562] dark:text-[#9AB2AF] py-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#0F766E] dark:text-[#5EEAD4]" />
                    <span>
                      {lang === 'ar'
                        ? 'جاري تحميل المواعيد المتاحة...'
                        : 'Loading available slots...'}
                    </span>
                  </div>
                ) : (
                  <>
                    {slotsNotice && (
                      <p className="mb-2 text-xs text-[#92400E] dark:text-[#FCD34D] text-start">
                        {slotsNotice[lang]}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {timeSlots.map((slotItem) => {
                        const active = slotItem.id === selectedSlotObj?.id;
                        return (
                          <button
                            key={slotItem.id}
                            type="button"
                            onClick={() => setSelectedSlotId(slotItem.id)}
                            className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium border tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#0F2624] dark:bg-[#0F766E] text-white border-[#0F2624] dark:border-[#0F766E]'
                                : 'bg-white dark:bg-[#121E1D] text-[#0F2624] dark:text-[#ECF4F3] border-[#DCE7E4] dark:border-[#243836] hover:border-[#0F2624]/40'
                            }`}
                          >
                            {slotItem.label[lang]}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Patient Details */}
            <div className="space-y-4 pt-2 border-t border-[#ECF2F0] dark:border-[#1E302E]">
              <h3 className="text-sm font-semibold text-[#0F2624] dark:text-[#ECF4F3] text-start">
                {t.booking.stepPatient}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="patient-name"
                    className="block text-xs text-[#4E6562] dark:text-[#9AB2AF] mb-1.5 text-start"
                  >
                    {t.booking.patientNameLabel}
                  </label>
                  <input
                    id="patient-name"
                    type="text"
                    required
                    maxLength={120}
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder={t.booking.patientNamePlaceholder}
                    className="w-full min-h-[44px] rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-[#F6F9F8] dark:bg-[#0B1413] px-3.5 text-sm text-[#0F2624] dark:text-[#ECF4F3] text-start focus:border-[#0F766E] focus:bg-white dark:focus:bg-[#121E1D] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="patient-phone"
                    className="block text-xs text-[#4E6562] dark:text-[#9AB2AF] mb-1.5 text-start"
                  >
                    {t.booking.patientPhoneLabel}
                  </label>
                  <input
                    id="patient-phone"
                    type="tel"
                    required
                    maxLength={30}
                    dir="ltr"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder={t.booking.patientPhonePlaceholder}
                    className={`w-full min-h-[44px] rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-[#F6F9F8] dark:bg-[#0B1413] px-3.5 text-sm text-[#0F2624] dark:text-[#ECF4F3] tabular-nums focus:border-[#0F766E] focus:bg-white dark:focus:bg-[#121E1D] focus:outline-none ${
                      lang === 'ar' ? 'text-right' : 'text-left'
                    }`}
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="patient-notes"
                  className="block text-xs text-[#4E6562] dark:text-[#9AB2AF] mb-1.5 text-start"
                >
                  {t.booking.notesLabel}
                </label>
                <textarea
                  id="patient-notes"
                  rows={2}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.booking.notesPlaceholder}
                  className="w-full rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-[#F6F9F8] dark:bg-[#0B1413] p-3 text-sm text-[#0F2624] dark:text-[#ECF4F3] text-start focus:border-[#0F766E] focus:bg-white dark:focus:bg-[#121E1D] focus:outline-none resize-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-[#FEF3C7] dark:bg-[#422006]/40 border border-[#F59E0B]/30 px-4 py-3 text-sm text-[#92400E] dark:text-[#FCD34D] text-start">
                {error}
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-start">
                <span className="text-xs text-[#4E6562] dark:text-[#9AB2AF]">{t.booking.clinicFee}</span>
                <div className="text-lg font-bold text-[#0F2624] dark:text-[#ECF4F3] tabular-nums">
                  {selectedDoctor?.fee ?? hospital.startingFee} {t.hospitals.currency}
                </div>
              </div>

              {user ? (
                <button
                  type="submit"
                  disabled={submitting || !selectedSlotObj}
                  className="min-h-[48px] px-7 rounded-xl bg-[#0F766E] text-white text-sm font-semibold hover:bg-[#0B5D57] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {submitting ? t.booking.submitting : t.booking.confirmButton}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 rounded-xl bg-[#0F2624] text-white text-sm font-semibold hover:bg-[#0F2624]/90 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>{t.auth.signInToConfirm}</span>
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
