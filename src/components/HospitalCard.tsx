import React, { useState } from 'react';
import { Building2, CalendarPlus, MapPin, Star } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { Hospital } from '../types';

interface HospitalCardProps {
  hospital: Hospital;
  onBook: (hospital: Hospital) => void;
}

export const HospitalCard: React.FC<HospitalCardProps> = ({ hospital, onBook }) => {
  const { lang, t } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] transition-colors hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/50">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECF2F0] dark:bg-[#1A2B29]">
        {!imgFailed ? (
          <img
            src={hospital.imageUrl}
            alt={hospital.imageAlt[lang]}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#E6F4F1] to-[#D4EAE5] p-6 text-center text-[#0F766E] dark:text-[#5EEAD4]">
            <Building2 className="w-10 h-10 mb-2 opacity-80" />
            <span className="text-sm font-semibold text-[#0F2624] dark:text-[#ECF4F3]">{hospital.name[lang]}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4E6562] dark:text-[#9AB2AF]">
          <span className="inline-flex items-center gap-1 font-medium text-[#0F2624] dark:text-[#ECF4F3]">
            <Star className="w-3.5 h-3.5 fill-[#B45309] text-[#B45309]" />
            <span className="tabular-nums">{hospital.rating.toFixed(1)}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {hospital.reviewsCount} {t.hospitals.reviews}
          </span>
          {hospital.emergencyAvailable && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#0F766E] dark:text-[#5EEAD4] font-medium">{t.hospitals.emergency24h}</span>
            </>
          )}
        </div>

        <h3 className="mt-2 text-lg font-bold text-[#0F2624] dark:text-[#ECF4F3] text-start">{hospital.name[lang]}</h3>

        <p className="mt-1 flex items-center gap-1.5 text-sm text-[#4E6562] dark:text-[#9AB2AF]">
          <MapPin className="w-4 h-4 shrink-0 text-[#0F766E] dark:text-[#5EEAD4]" />
          <span className="truncate">
            {hospital.district[lang]}
            {lang === 'ar' ? '، ' : ', '}
            {hospital.city[lang]}
          </span>
        </p>

        <p className="mt-3 text-xs text-[#4E6562] dark:text-[#9AB2AF] leading-relaxed text-start">
          {hospital.departments.map((d) => d[lang]).join(' · ')}
        </p>

        <div className="mt-auto pt-5 flex items-center justify-between gap-4 border-t border-[#ECF2F0] dark:border-[#1E302E]">
          <div className="text-start">
            <div className="text-[11px] text-[#4E6562] dark:text-[#9AB2AF]">{t.hospitals.startingFrom}</div>
            <div className="text-base font-bold text-[#0F2624] dark:text-[#ECF4F3] tabular-nums">
              {hospital.startingFee} {t.hospitals.currency}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onBook(hospital)}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B5D57] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <CalendarPlus className="w-4 h-4 shrink-0" />
            <span>{t.hospitals.bookNow}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
