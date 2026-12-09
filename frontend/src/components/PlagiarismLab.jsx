import React, { useEffect, useRef, useState } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Sparkles,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Scale,
  Compass,
} from 'lucide-react';
import { analyzePlagiarism, fetchPlagiarismPresets } from '../services/api';

const MAX_DOCUMENTS = 8;
const MAX_UPLOAD_BYTES = 100 * 1024;

const TIER_STYLES = {
  NONE: {
    stroke: '#10b981',
    badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  },
  MINIMAL: {
    stroke: '#06b6d4',
    badge: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
  },
  MODERATE: {
    stroke: '#f59e0b',
    badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  },
  SUBSTANTIAL: {
    stroke: '#f97316',
    badge: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30',
  },
  HIGH: {
    stroke: '#ef4444',
    badge: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30',
  },
};

const FALLBACK_DOCUMENTS = [
  {
    id: 1,
    name: 'Reference Paper',
    text: 'Information retrieval systems represent text documents as weighted vectors using term frequency and inverse document frequency. Cosine similarity computes the angle between document vectors to estimate lexical overlap independently of document length.',
  },
  {
    id: 2,
    name: 'Heavy Overlap Draft',
    text: 'Modern information retrieval systems encode text documents into weighted vectors through term frequency and inverse document frequency, using cosine similarity to compute the angle and measure lexical overlap regardless of document length.',
  },
];

function SimilarityGauge({ percentage, level }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage || 0));
  const offset = circumference - (clamped / 100) * circumference;
  const style = TIER_STYLES[level] || TIER_STYLES.MINIMAL;

  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke={style.stroke}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 500ms ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-base font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
          {clamped.toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

export default function PlagiarismLab({ t }) {
  const nextDocIdRef = useRef(10);
  const [presets, setPresets] = useState([]);
  const [documents, setDocuments] = useState(FALLBACK_DOCUMENTS);
  const [language, setLanguage] = useState('english');
  const [smoothIdf, setSmoothIdf] = useState(true);
  const [topK, setTopK] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const attachIds = (docs) =>
    docs.map((doc) => {
      nextDocIdRef.current += 1;
      return { id: nextDocIdRef.current, name: doc.name, text: doc.text };
    });

  useEffect(() => {
    let active = true;
    fetchPlagiarismPresets()
      .then((data) => {
        if (!active || !data?.presets?.length) return;
        setPresets(data.presets);
        const initial = data.presets[0];
        setDocuments(attachIds(initial.documents));
        setLanguage(initial.language);
      })
      .catch(() => {
        // fallback already loaded
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLoadPreset = (preset) => {
    setDocuments(attachIds(preset.documents));
    setLanguage(preset.language);
    setError('');
    setResult(null);
  };

  const handleDocChange = (docId, field, value) => {
    setDocuments((prev) =>
      prev.map((doc) => (doc.id === docId ? { ...doc, [field]: value } : doc))
    );
  };

  const handleUploadTxt = async (docId, inputEl) => {
    const file = inputEl.files?.[0];
    inputEl.value = '';
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(t.plagErrFileTooLarge);
      return;
    }
    const text = await file.text();
    setError('');
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === docId
          ? { ...doc, name: file.name.replace(/\.txt$/i, ''), text }
          : doc
      )
    );
  };

  const handleAddCandidate = () => {
    if (documents.length >= MAX_DOCUMENTS) return;
    nextDocIdRef.current += 1;
    setDocuments((prev) => [
      ...prev,
      { id: nextDocIdRef.current, name: `${t.plagDefaultCandidate} ${prev.length}`, text: '' },
    ]);
  };

  const handleRemoveCandidate = (docId) => {
    if (documents.length <= 2) return;
    setDocuments((prev) => prev.filter((doc, idx) => idx === 0 || doc.id !== docId));
  };

  const handleAnalyze = async (e) => {
    e?.preventDefault();
    setError('');

    const cleaned = documents.map((d, idx) => ({
      name: d.name.trim() || (idx === 0 ? t.plagDefaultBase : `${t.plagDefaultCandidate} ${idx}`),
      text: d.text.trim(),
    }));

    if (cleaned.some((d) => !d.text)) {
      setError(t.plagErrEmpty);
      return;
    }

    setLoading(true);
    try {
      const parsedTopK = topK.trim() ? Number(topK) : null;
      const data = await analyzePlagiarism({
        documents: cleaned,
        language,
        smooth_idf: smoothIdf,
        top_k: parsedTopK && parsedTopK > 0 ? parsedTopK : null,
      });
      setResult(data);
    } catch (err) {
      setError(err.message || t.plagErrGeneric);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro & Presets Bar */}
      <div className="rounded-2xl p-5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <Scale className="w-3.5 h-3.5" />
            {t.plagBadge}
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t.plagTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {t.plagSubtitlePrefix}{' '}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
              TF × IDF
            </code>
            {t.plagSubtitleSuffix}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleLoadPreset(preset)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Controls & Documents Form */}
      <form onSubmit={handleAnalyze} className="space-y-5">
        <div className="rounded-2xl p-4 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>{t.plagLangLabel}</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="english">English</option>
                <option value="portuguese">Português</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>{t.plagTopKLabel}</span>
              <input
                type="number"
                min="1"
                max="200"
                placeholder={t.plagTopKPlaceholder}
                value={topK}
                onChange={(e) => setTopK(e.target.value)}
                className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={smoothIdf}
                onChange={(e) => setSmoothIdf(e.target.checked)}
                className="rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
              />
              <span>{t.plagSmoothIdf}</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddCandidate}
              disabled={documents.length >= MAX_DOCUMENTS}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 disabled:opacity-40 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.plagAddDoc}
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm disabled:opacity-60 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t.plagAnalyzing}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {t.plagAnalyze}
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Documents Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {documents.map((doc, idx) => (
            <div
              key={doc.id}
              className={`rounded-2xl p-4 bg-white dark:bg-slate-900/70 border transition-colors ${
                idx === 0
                  ? 'border-indigo-500/50 dark:border-indigo-500/40 ring-1 ring-indigo-500/15'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <FileText
                    className={`w-4 h-4 shrink-0 ${
                      idx === 0 ? 'text-indigo-500' : 'text-slate-400'
                    }`}
                  />
                  <input
                    type="text"
                    value={doc.name}
                    onChange={(e) => handleDocChange(doc.id, 'name', e.target.value)}
                    className="w-full bg-transparent font-bold text-sm text-slate-900 dark:text-white focus:outline-none border-b border-transparent focus:border-indigo-500"
                  />
                  {idx === 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
                      {t.plagBaseBadge}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <label
                    className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                    title={t.plagUploadTitle}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept=".txt,text/plain"
                      className="hidden"
                      onChange={(e) => handleUploadTxt(doc.id, e.target)}
                    />
                  </label>
                  {idx > 0 && documents.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCandidate(doc.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                      title={t.plagRemoveTitle}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <textarea
                rows={5}
                value={doc.text}
                onChange={(e) => handleDocChange(doc.id, 'text', e.target.value)}
                placeholder={idx === 0 ? t.plagBasePlaceholder : t.plagCandPlaceholder}
                className="w-full rounded-xl p-3 text-sm leading-relaxed bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
              />
            </div>
          ))}
        </div>
      </form>

      {/* Results Dashboard */}
      {result && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              {t.plagResultsHeading}
            </h2>
            <span className="text-xs font-mono px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {t.plagVocabPrefix}: {result.vocabulary_size} {t.plagUniqueTerms} · Smooth IDF:{' '}
              {result.smooth_idf ? t.plagSmoothOn : t.plagSmoothOff}
            </span>
          </div>

          {/* Pairwise Comparisons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.comparisons.map((comp) => {
              const tier = TIER_STYLES[comp.level] || TIER_STYLES.MINIMAL;
              const tierLabel = t.tiers[comp.level] || comp.level;
              return (
                <div
                  key={comp.doc_b_index}
                  className="rounded-2xl p-5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-4"
                >
                  <div className="flex items-center gap-4">
                    <SimilarityGauge percentage={comp.percentage} level={comp.level} />

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {comp.doc_b_name}
                        </h3>
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${tier.badge}`}
                        >
                          {tierLabel} ({comp.level})
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {comp.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-1">
                        <span>cos(θ) = {comp.similarity.toFixed(4)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Compass className="w-3 h-3" /> θ = {comp.angle_degrees}°
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Overlapping Terms */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">
                      {t.plagSharedHeading} ({comp.shared_terms.length})
                    </span>
                    {comp.shared_terms.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t.plagNoShared}</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {comp.shared_terms.map((item) => (
                          <span
                            key={item.term}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-mono bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20"
                          >
                            <span>{item.term}</span>
                            <span className="text-[10px] opacity-70">
                              {item.combined_weight.toFixed(2)}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Top Terms per Document */}
          <div className="rounded-2xl p-5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              {t.plagTopTermsHeading}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {result.documents.map((doc) => {
                const maxWeight = doc.top_terms[0]?.weight || 1;
                return (
                  <div
                    key={doc.index}
                    className="rounded-xl p-3.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {doc.name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {doc.unique_terms} {t.plagTermsUnit}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {doc.top_terms.map((item) => (
                        <div key={item.term} className="space-y-0.5">
                          <div className="flex justify-between text-[11px] font-mono">
                            <span className="text-slate-700 dark:text-slate-300">{item.term}</span>
                            <span className="text-indigo-600 dark:text-indigo-400">
                              {item.weight.toFixed(3)}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                              style={{ width: `${Math.max(8, (item.weight / maxWeight) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
