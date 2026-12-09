import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import PlagiarismLab from './components/PlagiarismLab';
import TspVisualizerLab from './components/TspVisualizerLab';
import { TRANSLATIONS, safeReadStorage, safeWriteStorage } from './i18n/translations';
import { checkHealth } from './services/api';

function getInitialTab() {
  if (typeof window === 'undefined') return 'plagiarism';
  const tab = new URLSearchParams(window.location.search).get('tab');
  return tab === 'tsp' ? 'tsp' : 'plagiarism';
}

function getInitialLang() {
  const stored = safeReadStorage('algolab-lang', '');
  if (stored === 'en' || stored === 'pt') return stored;
  return 'en';
}

export default function App() {
  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [apiOnline, setApiOnline] = useState(false);
  const [lang, setLang] = useState(getInitialLang);
  const [theme, setTheme] = useState(() => safeReadStorage('algolab-theme', 'dark'));

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    safeWriteStorage('algolab-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    safeWriteStorage('algolab-lang', lang);
  }, [lang]);

  useEffect(() => {
    let mounted = true;
    const ping = async () => {
      const ok = await checkHealth();
      if (mounted) setApiOnline(ok);
    };
    ping();
    const timer = window.setInterval(ping, 15000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', nextTab);
    window.history.replaceState({}, '', url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        theme={theme}
        toggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        lang={lang}
        setLang={setLang}
        apiOnline={apiOnline}
        t={t}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'plagiarism' ? (
          <PlagiarismLab lang={lang} t={t} />
        ) : (
          <TspVisualizerLab lang={lang} t={t} />
        )}
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
        AlgoLab · IFSP Campus São Paulo (SPOMVAL &amp; SPOINOC) · {t.footerMaintained}{' '}
        <a
          href="https://portfolio-elton-araujo.vercel.app/"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          Elton Lima Araujo
        </a>
      </footer>
    </div>
  );
}
