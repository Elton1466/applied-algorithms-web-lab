import React from 'react';
import { FileSearch, Route, Sun, Moon, Cpu } from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  theme,
  toggleTheme,
  lang,
  setLang,
  apiOnline,
  t,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#0b1120]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center text-white shadow-sm shrink-0">
            <Cpu className="w-5 h-5" strokeWidth={2} />
          </div>
          <div className="truncate">
            <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white block leading-none">
              Algo<span className="text-indigo-500 dark:text-indigo-400">Lab</span>
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block mt-0.5">
              {t.brandSubtitle}
            </span>
          </div>
        </div>

        {/* Center Tabs */}
        <nav
          className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          aria-label={t.navAria}
        >
          <button
            type="button"
            onClick={() => setActiveTab('plagiarism')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'plagiarism'
                ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileSearch className="w-4 h-4" />
            <span>{t.tabPlagiarism}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tsp')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'tsp'
                ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Route className="w-4 h-4" />
            <span>{t.tabTsp}</span>
          </button>
        </nav>

        {/* Right Status, Language & Theme */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
            title={apiOnline ? t.apiOnlineTitle : t.apiConnectingTitle}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                apiOnline ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'
              }`}
            />
            <span>{apiOnline ? t.apiOnline : t.apiConnecting}</span>
          </div>

          <div
            className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold"
            role="group"
            aria-label="Language switcher"
          >
            {['en', 'pt'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-2 py-1 rounded-lg uppercase transition-colors ${
                  lang === code
                    ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            title={theme === 'dark' ? t.themeToLight : t.themeToDark}
            aria-label={t.themeAria}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
