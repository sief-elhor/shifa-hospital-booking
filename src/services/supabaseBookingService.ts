import { supabase } from '../lib/supabase';
import {
  Appointment,
  AppointmentStatus,
  Doctor,
  Hospital,
  LocalizedText,
  SpecialtyOption,
  TimeSlotOption,
} from '../types';
import { HERO_IMAGE_URL, HOSPITALS, SPECIALTIES } from '../data/hospitals';

export interface ServiceResult<T> {
  data: T;
  source: 'supabase' | 'fallback';
  notice?: LocalizedText;
}

const DEFAULT_FALLBACK_NOTICE: LocalizedText = {
  ar: 'يتم حالياً عرض بيانات تجريبية لأن جداول Supabase فارغة أو غير متاحة للصلاحيات الحالية.',
  en: 'Showing sample data because Supabase tables are empty or restricted by current RLS permissions.',
};

function formatTimeFromDb(rawTime: string): LocalizedText {
  if (!rawTime) return { ar: '—', en: '—' };
  const match = rawTime.match(/(\d{1,2}):(\d{2})/);
  if (!match) {
    return { ar: rawTime, en: rawTime };
  }
  const hour24 = parseInt(match[1], 10);
  const minute = match[2];
  const isPM = hour24 >= 12;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const hh = String(hour12).padStart(2, '0');
  return {
    ar: `${hh}:${minute} ${isPM ? 'م' : 'ص'}`,
    en: `${hh}:${minute} ${isPM ? 'PM' : 'AM'}`,
  };
}

function makePermissionNotice(errorMsg: string): LocalizedText {
  return {
    ar: `تعذر الاتصال بجداول Supabase (${errorMsg}). تم التبديل تلقائياً إلى البيانات الاحتياطية.`,
    en: `Could not query Supabase tables (${errorMsg}). Falling back to sample data automatically.`,
  };
}

interface RawSpecialtyRow {
  id: string | number;
  name_ar?: string | null;
  name_en?: string | null;
}

interface RawHospitalRow {
  id: string | number;
  name_ar?: string | null;
  name_en?: string | null;
  location_ar?: string | null;
  location_en?: string | null;
  city_ar?: string | null;
  city_en?: string | null;
  district_ar?: string | null;
  district_en?: string | null;
  address_ar?: string | null;
  address_en?: string | null;
  phone?: string | null;
  working_hours_ar?: string | null;
  working_hours_en?: string | null;
  emergency_available?: boolean | null;
  starting_price?: number | null;
  rating?: number | null;
  reviews_count?: number | null;
  image_url?: string | null;
  hospital_specialties?: Array<{
    specialty_id?: string | number | null;
    specialties?: RawSpecialtyRow | RawSpecialtyRow[] | null;
  }> | null;
}

interface RawDoctorRow {
  id: string | number;
  hospital_id?: string | number | null;
  specialty_id?: string | number | null;
  name_ar?: string | null;
  name_en?: string | null;
  consultation_fee?: number | null;
  specialties?: RawSpecialtyRow | RawSpecialtyRow[] | null;
}

interface RawTimeSlotRow {
  id: string | number;
  doctor_id?: string | number | null;
  slot_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  status?: string | null;
}

interface RawAppointmentRow {
  id: string | number;
  user_id?: string | null;
  hospital_id?: string | number | null;
  doctor_id?: string | number | null;
  slot_id?: string | number | null;
  time_slot_id?: string | number | null;
  appointment_date?: string | null;
  date?: string | null;
  time_slot?: string | null;
  patient_name?: string | null;
  patient_phone?: string | null;
  notes?: string | null;
  cancel_reason?: string | null;
  fee?: number | null;
  status?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  hospitals?: RawHospitalRow | RawHospitalRow[] | null;
  doctors?: RawDoctorRow | RawDoctorRow[] | null;
  time_slots?: RawTimeSlotRow | RawTimeSlotRow[] | null;
}

function unwrapOne<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? val[0] ?? null : val;
}

/**
 * Fetch hospitals along with their linked specialties (via hospital_specialties).
 */
export async function fetchHospitalsWithSpecialties(): Promise<ServiceResult<Hospital[]>> {
  try {
    const { data, error } = await supabase
      .from('hospitals')
      .select(
        `
        id,
        name_ar,
        name_en,
        location_ar,
        location_en,
        starting_price,
        rating,
        reviews_count,
        image_url,
        hospital_specialties (
          specialty_id,
          specialties (
            id,
            name_ar,
            name_en
          )
        )
      `
      )
      .order('rating', { ascending: false });

    if (error) {
      console.warn('Supabase fetchHospitalsWithSpecialties error:', error.message);
      return {
        data: HOSPITALS,
        source: 'fallback',
        notice: makePermissionNotice(error.message),
      };
    }

    if (!data || data.length === 0) {
      return {
        data: HOSPITALS,
        source: 'fallback',
        notice: DEFAULT_FALLBACK_NOTICE,
      };
    }

    const mapped: Hospital[] = (data as RawHospitalRow[]).map((row) => {
      const linkedSpecs = (row.hospital_specialties ?? [])
        .map((hs) => unwrapOne(hs.specialties))
        .filter((s): s is RawSpecialtyRow => Boolean(s));

      const departmentIds = linkedSpecs.map((s) => String(s.id));
      const departments: LocalizedText[] = linkedSpecs.map((s) => ({
        ar: s.name_ar || s.name_en || String(s.id),
        en: s.name_en || s.name_ar || String(s.id),
      }));

      const locAr = row.location_ar || row.city_ar || row.district_ar || 'مصر';
      const locEn = row.location_en || row.city_en || row.district_en || 'Egypt';

      return {
        id: String(row.id),
        name: {
          ar: row.name_ar || row.name_en || 'مستشفى',
          en: row.name_en || row.name_ar || 'Hospital',
        },
        city: { ar: locAr, en: locEn },
        district: { ar: row.district_ar || '', en: row.district_en || '' },
        address: { ar: row.address_ar || locAr, en: row.address_en || locEn },
        phone: row.phone || '16000',
        workingHours: {
          ar: row.working_hours_ar || 'يومياً 9:00 ص – 10:00 م',
          en: row.working_hours_en || 'Daily 9:00 AM – 10:00 PM',
        },
        emergencyAvailable: row.emergency_available ?? true,
        rating: Number(row.rating ?? 4.8),
        reviewsCount: Number(row.reviews_count ?? 0),
        imageUrl: row.image_url || HERO_IMAGE_URL,
        imageAlt: {
          ar: row.name_ar || 'صورة المستشفى',
          en: row.name_en || 'Hospital image',
        },
        departmentIds,
        departments,
        doctors: [],
        startingFee: Number(row.starting_price ?? 350),
      };
    });

    return { data: mapped, source: 'supabase' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      data: HOSPITALS,
      source: 'fallback',
      notice: makePermissionNotice(msg),
    };
  }
}

/**
 * Fetch specialties for the directory filter bar.
 */
export async function fetchSpecialties(): Promise<ServiceResult<SpecialtyOption[]>> {
  try {
    const { data, error } = await supabase.from('specialties').select('id, name_ar, name_en');
    if (error || !data || data.length === 0) {
      return { data: SPECIALTIES, source: 'fallback' };
    }
    const items: SpecialtyOption[] = [
      { id: 'all', label: { ar: 'الكل', en: 'All' } },
      ...(data as RawSpecialtyRow[]).map((s) => ({
        id: String(s.id),
        label: {
          ar: s.name_ar || s.name_en || String(s.id),
          en: s.name_en || s.name_ar || String(s.id),
        },
      })),
    ];
    return { data: items, source: 'supabase' };
  } catch {
    return { data: SPECIALTIES, source: 'fallback' };
  }
}

/**
 * Fetch doctors filtered by hospital_id and/or specialty_id.
 */
export async function fetchDoctors(
  hospitalId?: string,
  specialtyId?: string
): Promise<ServiceResult<Doctor[]>> {
  const getFallback = () => {
    let docs: Doctor[] = [];
    if (hospitalId) {
      docs = HOSPITALS.find((h) => h.id === hospitalId)?.doctors ?? [];
    } else {
      docs = HOSPITALS.flatMap((h) => h.doctors);
    }
    if (specialtyId && specialtyId !== 'all') {
      docs = docs.filter((d) => d.departmentId === specialtyId);
    }
    return docs;
  };

  try {
    let query = supabase
      .from('doctors')
      .select(
        `
        id,
        hospital_id,
        specialty_id,
        name_ar,
        name_en,
        consultation_fee,
        specialties (
          id,
          name_ar,
          name_en
        )
      `
      );

    if (hospitalId !== undefined && hospitalId !== '') {
      query = query.eq('hospital_id', hospitalId);
    }
    if (specialtyId && specialtyId !== 'all') {
      query = query.eq('specialty_id', specialtyId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Supabase fetchDoctors error:', {
        message: error.message,
        hospitalId,
        specialtyId,
      });
      return {
        data: [],
        source: 'supabase',
        notice: {
          ar: `تعذر تحميل الأطباء من قاعدة البيانات (${error.message}).`,
          en: `Could not load doctors from database (${error.message}).`,
        },
      };
    }

    if (!data || data.length === 0) {
      console.warn('Supabase fetchDoctors returned empty:', { hospitalId, specialtyId });
      return {
        data: [],
        source: 'supabase',
        notice: {
          ar: 'لا يوجد أطباء متاحون لهذا التخصص في هذا المستشفى',
          en: 'No doctors available for this specialty at this hospital',
        },
      };
    }

    const mapped: Doctor[] = (data as RawDoctorRow[]).map((d) => {
      const spec = unwrapOne(d.specialties);
      return {
        id: String(d.id),
        name: {
          ar: d.name_ar || d.name_en || 'طبيب',
          en: d.name_en || d.name_ar || 'Doctor',
        },
        title: {
          ar: spec?.name_ar ? `استشاري ${spec.name_ar}` : 'استشاري متخصص',
          en: spec?.name_en ? `${spec.name_en} Specialist` : 'Specialist Consultant',
        },
        departmentId: String(d.specialty_id ?? spec?.id ?? ''),
        department: {
          ar: spec?.name_ar || spec?.name_en || '',
          en: spec?.name_en || spec?.name_ar || '',
        },
        fee: Number(d.consultation_fee ?? 400),
        experienceYears: 0,
        availableSlots: [],
      };
    });

    return { data: mapped, source: 'supabase' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Supabase fetchDoctors exception:', msg);
    return {
      data: getFallback(),
      source: 'fallback',
      notice: makePermissionNotice(msg),
    };
  }
}

/**
 * Fetch available time_slots (status = 'available') for a selected doctor and date.
 */
export async function fetchAvailableTimeSlots(
  doctorId: string,
  date: string
): Promise<ServiceResult<TimeSlotOption[]>> {
  const getFallback = () => {
    for (const h of HOSPITALS) {
      const found = h.doctors.find((d) => d.id === doctorId);
      if (found) return found.availableSlots;
    }
    return [];
  };

  try {
    const { data, error } = await supabase
      .from('time_slots')
      .select('id, doctor_id, slot_date, start_time, end_time, status')
      .eq('doctor_id', doctorId)
      .eq('slot_date', date)
      .eq('status', 'available')
      .order('start_time', { ascending: true });

    if (error) {
      console.error('Supabase fetchAvailableTimeSlots error:', {
        message: error.message,
        doctorId,
        date,
      });
      return {
        data: getFallback(),
        source: 'fallback',
        notice: makePermissionNotice(error.message),
      };
    }

    if (!data || data.length === 0) {
      console.warn('Supabase fetchAvailableTimeSlots returned empty:', { doctorId, date });
      return {
        data: [],
        source: 'supabase',
        notice: {
          ar: 'لا توجد مواعيد متاحة في هذا اليوم. اختر يوماً آخر.',
          en: 'No available time slots on this date. Please pick another day.',
        },
      };
    }

    const slots: TimeSlotOption[] = (data as RawTimeSlotRow[]).map((s) => ({
      id: String(s.id),
      label: formatTimeFromDb(String(s.start_time ?? '')),
      status: 'available',
      slotDate: s.slot_date || date,
    }));

    return { data: slots, source: 'supabase' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Supabase fetchAvailableTimeSlots exception:', msg);
    return {
      data: getFallback(),
      source: 'fallback',
      notice: makePermissionNotice(msg),
    };
  }
}

export interface CreateAppointmentInput {
  userId: string;
  hospitalId: string;
  doctorId: string;
  slotId?: string;
  date: string;
  timeSlotLabel: string;
  patientName: string;
  patientPhone: string;
  notes?: string;
  fee: number;
}

/**
 * Create a new row in appointments and mark the linked time_slots row as 'booked'.
 */
export async function createSupabaseAppointment(
  input: CreateAppointmentInput
): Promise<ServiceResult<{ id: string } | null>> {
  try {
    const insertPayload: Record<string, unknown> = {
      user_id: input.userId,
      hospital_id: input.hospitalId,
      doctor_id: input.doctorId,
      patient_name: input.patientName,
      patient_phone: input.patientPhone,
      notes: input.notes || null,
      fee: input.fee,
      status: 'confirmed',
    };

    if (input.slotId) {
      insertPayload.slot_id = input.slotId;
    }

    const { data, error } = await supabase
      .from('appointments')
      .insert(insertPayload)
      .select('id')
      .single();

    if (error) {
      console.warn('Supabase createAppointment error:', error.message);
      return {
        data: null,
        source: 'fallback',
        notice: makePermissionNotice(error.message),
      };
    }

    if (input.slotId) {
      const { error: slotError } = await supabase
        .from('time_slots')
        .update({ status: 'booked' })
        .eq('id', input.slotId);

      if (slotError) {
        console.warn('Supabase time_slot update warning:', slotError.message);
      }
    }

    return {
      data: { id: String(data?.id ?? '') },
      source: 'supabase',
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      data: null,
      source: 'fallback',
      notice: makePermissionNotice(msg),
    };
  }
}

/**
 * Fetch appointments for "مواعيدي" (My Bookings) with joined hospital, doctor, and slot details.
 */
export async function fetchSupabaseAppointments(
  userId?: string
): Promise<ServiceResult<Appointment[]>> {
  try {
    let query = supabase
      .from('appointments')
      .select(
        `
        id,
        user_id,
        hospital_id,
        doctor_id,
        slot_id,
        patient_name,
        patient_phone,
        notes,
        cancel_reason,
        fee,
        status,
        created_at,
        hospitals (
          id,
          name_ar,
          name_en,
          location_ar,
          location_en
        ),
        doctors (
          id,
          name_ar,
          name_en,
          specialties (
            id,
            name_ar,
            name_en
          )
        ),
        time_slots (
          id,
          slot_date,
          start_time,
          end_time,
          status
        )
      `
      )
      .order('created_at', { ascending: false });

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;

    if (error) {
      console.warn('Supabase fetchAppointments error:', error.message);
      return {
        data: [],
        source: 'fallback',
        notice: makePermissionNotice(error.message),
      };
    }

    if (!data || data.length === 0) {
      return { data: [], source: 'supabase' };
    }

    const mapped: Appointment[] = (data as RawAppointmentRow[]).map((row) => {
      const hosp = unwrapOne(row.hospitals);
      const doc = unwrapOne(row.doctors);
      const spec = unwrapOne(doc?.specialties);
      const slot = unwrapOne(row.time_slots);
      const rawStatus = String(row.status ?? 'confirmed');
      const status: AppointmentStatus =
        rawStatus === 'cancelled' || rawStatus === 'completed' ? rawStatus : 'confirmed';

      return {
        id: String(row.id),
        userId: String(row.user_id ?? ''),
        hospitalId: String(row.hospital_id ?? hosp?.id ?? ''),
        hospitalName: hosp?.name_ar || hosp?.name_en || '',
        hospitalNameEn: hosp?.name_en || hosp?.name_ar || '',
        city: hosp?.location_ar || hosp?.city_ar || '',
        cityEn: hosp?.location_en || hosp?.city_en || '',
        department: spec?.name_ar || spec?.name_en || '',
        departmentEn: spec?.name_en || spec?.name_ar || '',
        doctorId: row.doctor_id ? String(row.doctor_id) : doc ? String(doc.id) : undefined,
        doctorName: doc?.name_ar || doc?.name_en || '',
        doctorNameEn: doc?.name_en || doc?.name_ar || '',
        slotId: row.slot_id ? String(row.slot_id) : slot ? String(slot.id) : undefined,
        date: slot?.slot_date || row.appointment_date || row.date || '',
        timeSlot: slot?.start_time ? formatTimeFromDb(slot.start_time).en : row.time_slot || '',
        patientName: row.patient_name || '',
        patientPhone: row.patient_phone || '',
        notes: row.notes || undefined,
        cancelReason: row.cancel_reason || undefined,
        fee: Number(row.fee ?? 0),
        status,
        source: 'supabase',
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    });

    return { data: mapped, source: 'supabase' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      data: [],
      source: 'fallback',
      notice: makePermissionNotice(msg),
    };
  }
}

/**
 * Cancel an appointment in Supabase (status='cancelled', save cancel_reason)
 * and release the linked time_slot back to status='available'.
 */
export async function cancelSupabaseAppointment(
  appointmentId: string,
  slotId?: string,
  cancelReason?: string
): Promise<ServiceResult<boolean>> {
  try {
    const { error } = await supabase
      .from('appointments')
      .update({
        status: 'cancelled',
        cancel_reason: cancelReason || 'Cancelled by patient',
      })
      .eq('id', appointmentId);

    if (error) {
      console.warn('Supabase cancelAppointment error:', error.message);
      return {
        data: false,
        source: 'fallback',
        notice: makePermissionNotice(error.message),
      };
    }

    if (slotId) {
      const { error: slotError } = await supabase
        .from('time_slots')
        .update({ status: 'available' })
        .eq('id', slotId);

      if (slotError) {
        console.warn('Supabase release slot warning:', slotError.message);
      }
    }

    return { data: true, source: 'supabase' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      data: false,
      source: 'fallback',
      notice: makePermissionNotice(msg),
    };
  }
}
