export type AppTab = 'home' | 'hospitals' | 'appointments' | 'chat' | 'admin' | 'profile';

export type UserRole = 'admin' | 'user';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface TimeSlotOption {
  id: string;
  label: LocalizedText;
  status?: 'available' | 'booked' | 'cancelled';
  slotDate?: string;
}

export interface SpecialtyOption {
  id: string;
  label: LocalizedText;
}

export interface Doctor {
  id: string;
  name: LocalizedText;
  title: LocalizedText;
  departmentId: string;
  department: LocalizedText;
  fee: number;
  experienceYears: number;
  availableSlots: TimeSlotOption[];
}

export interface Hospital {
  id: string;
  name: LocalizedText;
  city: LocalizedText;
  district: LocalizedText;
  address: LocalizedText;
  phone: string;
  workingHours: LocalizedText;
  emergencyAvailable: boolean;
  rating: number;
  reviewsCount: number;
  imageUrl: string;
  imageAlt: LocalizedText;
  departmentIds: string[];
  departments: LocalizedText[];
  doctors: Doctor[];
  startingFee: number;
}

export type AppointmentStatus = 'confirmed' | 'cancelled' | 'completed';

export interface Appointment {
  id: string;
  userId: string;
  hospitalId: string;
  hospitalName: string;
  hospitalNameEn?: string;
  city: string;
  cityEn?: string;
  department: string;
  departmentEn?: string;
  doctorId?: string;
  doctorName: string;
  doctorNameEn?: string;
  slotId?: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  patientName: string;
  patientPhone: string;
  notes?: string;
  cancelReason?: string;
  fee: number;
  status: AppointmentStatus;
  source?: 'supabase' | 'firestore';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  phone?: string;
  role: UserRole;
}
