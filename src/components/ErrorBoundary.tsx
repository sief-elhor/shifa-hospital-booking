import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Language, translations } from '../i18n/translations';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let lang: Language = 'ar';
      try {
        const saved = window.localStorage.getItem('shifa_lang');
        if (saved === 'en' || saved === 'ar') lang = saved;
      } catch {
        // default to ar
      }
      const copy = translations[lang].errorBoundary;
      return (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="min-h-screen bg-[#F6F9F8] dark:bg-[#0B1413] flex items-center justify-center p-6 text-center"
        >
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#121E1D] border border-[#DCE7E4] dark:border-[#243836] p-8">
            <h1 className="text-xl font-bold text-[#0F2624] dark:text-[#ECF4F3]">{copy.title}</h1>
            <p className="mt-2 text-sm text-[#4E6562] dark:text-[#9AB2AF] leading-relaxed">{copy.subtitle}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 min-h-[44px] px-6 rounded-xl bg-[#0F766E] text-white text-sm font-semibold hover:bg-[#0B5D57] transition-colors cursor-pointer"
            >
              {copy.reload}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
