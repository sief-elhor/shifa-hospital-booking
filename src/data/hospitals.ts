import { Hospital, LocalizedText, SpecialtyOption, TimeSlotOption } from '../types';
import { Language } from '../i18n/translations';

export const HERO_IMAGE_URL = '/src/assets/images/hospital_hero_1797277267989.jpg';

const slot = (id: string, hour24: number, minute: number): TimeSlotOption => {
  const isPM = hour24 >= 12;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const hh = String(hour12).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return {
    id,
    label: {
      ar: `${hh}:${mm} ${isPM ? 'م' : 'ص'}`,
      en: `${hh}:${mm} ${isPM ? 'PM' : 'AM'}`,
    },
  };
};

export const SPECIALTY_MAP: Record<string, LocalizedText> = {
  all: { ar: 'الكل', en: 'All' },
  internal: { ar: 'الباطنة', en: 'Internal Medicine' },
  cardiology: { ar: 'القلب', en: 'Cardiology' },
  orthopedics: { ar: 'العظام', en: 'Orthopedics' },
  pediatrics: { ar: 'الأطفال', en: 'Pediatrics' },
  ophthalmology: { ar: 'العيون', en: 'Ophthalmology' },
  dermatology: { ar: 'الجلدية', en: 'Dermatology' },
  dental: { ar: 'الأسنان', en: 'Dentistry' },
  obgyn: { ar: 'النساء والتوليد', en: 'OB/GYN' },
  neurology: { ar: 'الأعصاب', en: 'Neurology' },
  ent: { ar: 'الأنف والأذن', en: 'ENT' },
  gastro: { ar: 'الجهاز الهضمي', en: 'Gastroenterology' },
};

export const SPECIALTIES: SpecialtyOption[] = Object.entries(SPECIALTY_MAP).map(
  ([id, label]) => ({ id, label })
);

export const HOSPITALS: Hospital[] = [
  {
    id: 'dar-al-fouad',
    name: { ar: 'مستشفى دار الفؤاد', en: 'Dar Al Fouad Hospital' },
    city: { ar: 'القاهرة', en: 'Cairo' },
    district: { ar: 'مدينة نصر', en: 'Nasr City' },
    address: {
      ar: 'تقاطع طريق النصر مع شارع يوسف عباس، مدينة نصر',
      en: 'Intersection of Al Nasr Rd & Youssef Abbas St, Nasr City',
    },
    phone: '16370',
    workingHours: {
      ar: 'يومياً 8:00 ص – 11:00 م',
      en: 'Daily 8:00 AM – 11:00 PM',
    },
    emergencyAvailable: true,
    rating: 4.9,
    reviewsCount: 1240,
    imageUrl: '/src/assets/images/hospital_cairo_1797277267546.jpg',
    imageAlt: {
      ar: 'الواجهة الخارجية الحديثة لمستشفى دار الفؤاد',
      en: 'Modern exterior facade of Dar Al Fouad Hospital',
    },
    departmentIds: ['cardiology', 'orthopedics', 'internal', 'pediatrics'],
    departments: [
      SPECIALTY_MAP.cardiology,
      SPECIALTY_MAP.orthopedics,
      SPECIALTY_MAP.internal,
      SPECIALTY_MAP.pediatrics,
    ],
    startingFee: 450,
    doctors: [
      {
        id: 'dr-ahmed-mansour',
        name: { ar: 'د. أحمد منصور', en: 'Dr. Ahmed Mansour' },
        title: {
          ar: 'استشاري أمراض القلب والقسطرة',
          en: 'Consultant Cardiologist & Interventional Specialist',
        },
        departmentId: 'cardiology',
        department: SPECIALTY_MAP.cardiology,
        fee: 650,
        experienceYears: 18,
        availableSlots: [
          slot('10:00', 10, 0),
          slot('11:30', 11, 30),
          slot('14:00', 14, 0),
          slot('17:30', 17, 30),
          slot('19:00', 19, 0),
        ],
      },
      {
        id: 'dr-salma-hamed',
        name: { ar: 'د. سلمى حامد', en: 'Dr. Salma Hamed' },
        title: {
          ar: 'استشاري الباطنة العامة والسكري',
          en: 'Consultant of Internal Medicine & Diabetes',
        },
        departmentId: 'internal',
        department: SPECIALTY_MAP.internal,
        fee: 450,
        experienceYears: 12,
        availableSlots: [
          slot('09:30', 9, 30),
          slot('12:00', 12, 0),
          slot('15:00', 15, 0),
          slot('18:00', 18, 0),
        ],
      },
      {
        id: 'dr-karim-nasser',
        name: { ar: 'د. كريم ناصر', en: 'Dr. Karim Nasser' },
        title: {
          ar: 'أستاذ جراحة العظام والمفاصل',
          en: 'Professor of Orthopedic & Joint Surgery',
        },
        departmentId: 'orthopedics',
        department: SPECIALTY_MAP.orthopedics,
        fee: 600,
        experienceYears: 20,
        availableSlots: [
          slot('13:00', 13, 0),
          slot('14:30', 14, 30),
          slot('16:00', 16, 0),
          slot('20:00', 20, 0),
        ],
      },
      {
        id: 'dr-rana-elmasry',
        name: { ar: 'د. رنا المصري', en: 'Dr. Rana El-Masry' },
        title: {
          ar: 'استشاري طب الأطفال وحديثي الولادة',
          en: 'Consultant Pediatrician & Neonatologist',
        },
        departmentId: 'pediatrics',
        department: SPECIALTY_MAP.pediatrics,
        fee: 450,
        experienceYears: 11,
        availableSlots: [
          slot('10:30', 10, 30),
          slot('12:30', 12, 30),
          slot('16:30', 16, 30),
          slot('18:30', 18, 30),
        ],
      },
    ],
  },
  {
    id: 'saudi-german-cairo',
    name: { ar: 'المستشفى السعودي الألماني', en: 'Saudi German Hospital' },
    city: { ar: 'القاهرة', en: 'Cairo' },
    district: { ar: 'النزهة الجديدة', en: 'New Nozha' },
    address: {
      ar: 'شارع جوزيف تيتو، أمام محور طه حسين، النزهة الجديدة',
      en: 'Joseph Tito St, in front of Taha Hussein Axis, New Nozha',
    },
    phone: '16259',
    workingHours: {
      ar: 'يومياً 24 ساعة للعيادات والمناوبة',
      en: 'Open Daily 24 Hours',
    },
    emergencyAvailable: true,
    rating: 4.8,
    reviewsCount: 980,
    imageUrl: '/src/assets/images/hospital_hero_1797277267989.jpg',
    imageAlt: {
      ar: 'الردهة الرئيسية المضيئة في المستشفى السعودي الألماني',
      en: 'Bright main atrium of Saudi German Hospital',
    },
    departmentIds: ['neurology', 'orthopedics', 'obgyn', 'internal', 'cardiology'],
    departments: [
      SPECIALTY_MAP.neurology,
      SPECIALTY_MAP.orthopedics,
      SPECIALTY_MAP.obgyn,
      SPECIALTY_MAP.internal,
      SPECIALTY_MAP.cardiology,
    ],
    startingFee: 500,
    doctors: [
      {
        id: 'dr-youssef-abdelrahman',
        name: { ar: 'د. يوسف عبد الرحمن', en: 'Dr. Youssef Abdelrahman' },
        title: {
          ar: 'استشاري المخ والأعصاب',
          en: 'Consultant Neurologist',
        },
        departmentId: 'neurology',
        department: SPECIALTY_MAP.neurology,
        fee: 700,
        experienceYears: 16,
        availableSlots: [
          slot('11:00', 11, 0),
          slot('13:00', 13, 0),
          slot('16:00', 16, 0),
          slot('19:30', 19, 30),
        ],
      },
      {
        id: 'dr-mona-elsherif',
        name: { ar: 'د. منى الشريف', en: 'Dr. Mona El-Sherif' },
        title: {
          ar: 'استشاري النساء والتوليد ومتابعة الحمل',
          en: 'Consultant OB/GYN & Prenatal Care',
        },
        departmentId: 'obgyn',
        department: SPECIALTY_MAP.obgyn,
        fee: 550,
        experienceYears: 15,
        availableSlots: [
          slot('10:00', 10, 0),
          slot('12:00', 12, 0),
          slot('15:30', 15, 30),
          slot('18:00', 18, 0),
        ],
      },
      {
        id: 'dr-hany-fawzy',
        name: { ar: 'د. هاني فوزي', en: 'Dr. Hany Fawzy' },
        title: {
          ar: 'استشاري الباطنة والكبد',
          en: 'Consultant of Internal Medicine & Hepatology',
        },
        departmentId: 'internal',
        department: SPECIALTY_MAP.internal,
        fee: 500,
        experienceYears: 14,
        availableSlots: [
          slot('09:00', 9, 0),
          slot('11:30', 11, 30),
          slot('14:30', 14, 30),
          slot('17:00', 17, 0),
        ],
      },
    ],
  },
  {
    id: 'alex-international',
    name: { ar: 'مستشفى الإسكندرية الدولي', en: 'Alexandria International Hospital' },
    city: { ar: 'الإسكندرية', en: 'Alexandria' },
    district: { ar: 'سموحة', en: 'Smouha' },
    address: {
      ar: 'شارع بهاء الدين الغتوري، سموحة، الإسكندرية',
      en: 'Bahaa El-Din El-Ghatwary St, Smouha, Alexandria',
    },
    phone: '16540',
    workingHours: {
      ar: 'السبت – الخميس 9:00 ص – 10:00 م',
      en: 'Sat – Thu 9:00 AM – 10:00 PM',
    },
    emergencyAvailable: true,
    rating: 4.8,
    reviewsCount: 760,
    imageUrl: '/src/assets/images/hospital_alex_1797277268686.jpg',
    imageAlt: {
      ar: 'المبنى الساحلي الحديث لمستشفى الإسكندرية الدولي',
      en: 'Contemporary coastal building of Alexandria International Hospital',
    },
    departmentIds: ['ophthalmology', 'dermatology', 'pediatrics', 'internal', 'dental'],
    departments: [
      SPECIALTY_MAP.ophthalmology,
      SPECIALTY_MAP.dermatology,
      SPECIALTY_MAP.pediatrics,
      SPECIALTY_MAP.internal,
      SPECIALTY_MAP.dental,
    ],
    startingFee: 350,
    doctors: [
      {
        id: 'dr-tamer-elgendy',
        name: { ar: 'د. تامر الجندي', en: 'Dr. Tamer El-Gendy' },
        title: {
          ar: 'استشاري جراحة العيون والليزك',
          en: 'Consultant Ophthalmologist & LASIK Surgeon',
        },
        departmentId: 'ophthalmology',
        department: SPECIALTY_MAP.ophthalmology,
        fee: 450,
        experienceYears: 13,
        availableSlots: [
          slot('10:00', 10, 0),
          slot('12:30', 12, 30),
          slot('15:00', 15, 0),
          slot('18:30', 18, 30),
        ],
      },
      {
        id: 'dr-nourhan-adel',
        name: { ar: 'د. نورهان عادل', en: 'Dr. Nourhan Adel' },
        title: {
          ar: 'أخصائية الجلدية والتجميل الطبي',
          en: 'Dermatology & Aesthetic Medicine Specialist',
        },
        departmentId: 'dermatology',
        department: SPECIALTY_MAP.dermatology,
        fee: 380,
        experienceYears: 9,
        availableSlots: [
          slot('11:00', 11, 0),
          slot('13:30', 13, 30),
          slot('16:00', 16, 0),
          slot('19:00', 19, 0),
        ],
      },
      {
        id: 'dr-omar-khalil',
        name: { ar: 'د. عمر خليل', en: 'Dr. Omar Khalil' },
        title: {
          ar: 'استشاري طب وزراعة الأسنان',
          en: 'Consultant Dentist & Implantologist',
        },
        departmentId: 'dental',
        department: SPECIALTY_MAP.dental,
        fee: 350,
        experienceYears: 10,
        availableSlots: [
          slot('10:30', 10, 30),
          slot('14:00', 14, 0),
          slot('17:00', 17, 0),
          slot('20:00', 20, 0),
        ],
      },
    ],
  },
  {
    id: 'nile-medical-center',
    name: { ar: 'مركز النيل التخصصي', en: 'Nile Specialized Center' },
    city: { ar: 'الجيزة', en: 'Giza' },
    district: { ar: 'المهندسين', en: 'Mohandessin' },
    address: {
      ar: '42 شارع جامعة الدول العربية، المهندسين، الجيزة',
      en: '42 Gameat El-Dowal El-Arabeya St, Mohandessin, Giza',
    },
    phone: '16912',
    workingHours: {
      ar: 'يومياً 9:00 ص – 9:30 م',
      en: 'Daily 9:00 AM – 9:30 PM',
    },
    emergencyAvailable: false,
    rating: 4.7,
    reviewsCount: 540,
    imageUrl: '/src/assets/images/clinic_room_1797277268441.jpg',
    imageAlt: {
      ar: 'غرفة كشف هادئة وحديثة في مركز النيل التخصصي',
      en: 'Calm modern consultation room at Nile Specialized Center',
    },
    departmentIds: ['dental', 'ophthalmology', 'ent', 'dermatology', 'gastro'],
    departments: [
      SPECIALTY_MAP.dental,
      SPECIALTY_MAP.ophthalmology,
      SPECIALTY_MAP.ent,
      SPECIALTY_MAP.dermatology,
      SPECIALTY_MAP.gastro,
    ],
    startingFee: 320,
    doctors: [
      {
        id: 'dr-heba-mostafa',
        name: { ar: 'د. هبة مصطفى', en: 'Dr. Heba Mostafa' },
        title: {
          ar: 'استشاري الأنف والأذن والحنجرة',
          en: 'Consultant ENT Specialist',
        },
        departmentId: 'ent',
        department: SPECIALTY_MAP.ent,
        fee: 350,
        experienceYears: 11,
        availableSlots: [
          slot('11:00', 11, 0),
          slot('13:00', 13, 0),
          slot('16:30', 16, 30),
          slot('19:00', 19, 0),
        ],
      },
      {
        id: 'dr-khaled-saeed',
        name: { ar: 'د. خالد سعيد', en: 'Dr. Khaled Saeed' },
        title: {
          ar: 'استشاري الجهاز الهضمي والمناظير',
          en: 'Consultant Gastroenterologist & Endoscopist',
        },
        departmentId: 'gastro',
        department: SPECIALTY_MAP.gastro,
        fee: 480,
        experienceYears: 17,
        availableSlots: [
          slot('10:00', 10, 0),
          slot('12:00', 12, 0),
          slot('15:00', 15, 0),
          slot('18:00', 18, 0),
        ],
      },
      {
        id: 'dr-dina-farouk',
        name: { ar: 'د. دينا فاروق', en: 'Dr. Dina Farouk' },
        title: {
          ar: 'استشاري تقويم وتجميل الأسنان',
          en: 'Consultant Orthodontist & Cosmetic Dentist',
        },
        departmentId: 'dental',
        department: SPECIALTY_MAP.dental,
        fee: 320,
        experienceYears: 8,
        availableSlots: [
          slot('12:30', 12, 30),
          slot('14:30', 14, 30),
          slot('17:30', 17, 30),
          slot('20:00', 20, 0),
        ],
      },
    ],
  },
];

export function getUpcomingDates(lang: Language) {
  const days: Array<{ iso: string; dayName: string; dayNum: string; monthName: string }> = [];
  const locale = lang === 'ar' ? 'ar-EG' : 'en-US';
  const dayFormatter = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  const monthFormatter = new Intl.DateTimeFormat(locale, { month: 'short' });
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    days.push({
      iso,
      dayName:
        i === 0
          ? lang === 'ar'
            ? 'اليوم'
            : 'Today'
          : i === 1
          ? lang === 'ar'
            ? 'غداً'
            : 'Tomorrow'
          : dayFormatter.format(d),
      dayNum: String(d.getDate()),
      monthName: monthFormatter.format(d),
    });
  }
  return days;
}

export function formatTimeSlotDisplay(rawSlot: string, lang: Language): string {
  if (!rawSlot) return rawSlot;
  if (lang === 'en') {
    return rawSlot.replace('ص', 'AM').replace('م', 'PM').trim();
  }
  return rawSlot.replace('AM', 'ص').replace('PM', 'م').trim();
}

export function formatDateDisplay(isoDate: string, lang: Language): string {
  if (!isoDate) return isoDate;
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  const locale = lang === 'ar' ? 'ar-EG' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function localizeHospitalName(rawName: string, hospitalId: string, lang: Language): string {
  const match = HOSPITALS.find((h) => h.id === hospitalId || h.name.ar === rawName || h.name.en === rawName);
  return match ? match.name[lang] : rawName;
}

export function localizeCityName(rawCity: string, hospitalId: string, lang: Language): string {
  const match = HOSPITALS.find((h) => h.id === hospitalId || h.city.ar === rawCity || h.city.en === rawCity);
  return match ? match.city[lang] : rawCity;
}

export function localizeDepartmentName(rawDept: string, lang: Language): string {
  const found = Object.values(SPECIALTY_MAP).find(
    (item) => item.ar === rawDept || item.en.toLowerCase() === rawDept.toLowerCase()
  );
  return found ? found[lang] : rawDept;
}

export function localizeDoctorName(rawDoctor: string, lang: Language): string {
  for (const h of HOSPITALS) {
    const doc = h.doctors.find((d) => d.name.ar === rawDoctor || d.name.en === rawDoctor);
    if (doc) return doc.name[lang];
  }
  return rawDoctor;
}
