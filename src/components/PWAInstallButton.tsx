import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../i18n/LanguageContext';

interface PWAInstallButtonProps {
  variant?: 'default' | 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'default' }) => {
  const { t } = useLanguage();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  const steps = isIOS ? t.pwa.iosSteps : t.pwa.otherSteps;

  return (
    <>
      {variant === 'card' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0B5D57] transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">
            {isInstallable ? t.pwa.installCardNow : t.pwa.installCardGuide}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE7E4] dark:border-[#243836] bg-white dark:bg-[#121E1D] text-[#0F2624] dark:text-[#ECF4F3] font-medium hover:bg-[#ECF2F0] dark:hover:bg-[#1A2B29] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            variant === 'compact' ? 'min-h-[40px] px-3 py-2 text-xs' : 'min-h-[44px] px-4 py-2 text-sm'
          }`}
        >
          {isInstallable ? (
            <Download className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4] shrink-0" />
          ) : (
            <Smartphone className="w-4 h-4 text-[#0F766E] dark:text-[#5EEAD4] shrink-0" />
          )}
          <span>{isInstallable ? t.pwa.installShort : t.pwa.installDownload}</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F2624]/45 backdrop-blur-xs p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#121E1D] p-6 border border-[#DCE7E4] dark:border-[#243836] shadow-xl text-start"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#0F2624] dark:text-[#ECF4F3]">{t.pwa.modalTitle}</h3>
                <p className="mt-1 text-sm text-[#4E6562] dark:text-[#9AB2AF]">{t.pwa.modalSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={t.auth.close}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4E6562] dark:text-[#9AB2AF] hover:bg-[#ECF2F0] dark:hover:bg-[#1A2B29] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ol className="mt-5 space-y-3 text-sm text-[#0F2624] dark:text-[#ECF4F3] leading-relaxed">
              {steps.map((stepText, idx) => (
                <li key={idx} className="flex gap-3">
                  <span className="font-bold text-[#0F766E] dark:text-[#5EEAD4] tabular-nums shrink-0">
                    {idx + 1}.
                  </span>
                  <span>{stepText}</span>
                </li>
              ))}
            </ol>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-[#0F766E] text-white text-sm font-semibold hover:bg-[#0B5D57] transition-colors cursor-pointer"
            >
              {t.pwa.gotIt}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
