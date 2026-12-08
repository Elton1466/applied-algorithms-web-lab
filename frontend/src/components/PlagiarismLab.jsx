import React, { useEffect, useState } from 'react';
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

const TIER_STYLES = {
  NONE: {
    stroke: '#10b981',
    badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    labelPt: 'Sem Plágio',
  },
  MINIMAL: {
    stroke: '#06b6d4',
    badge: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
    labelPt: 'Mínima',
  },
  MODERATE: {
    stroke: '#f59e0b',
    badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    labelPt: 'Moderada',
  },
  SUBSTANTIAL: {
    stroke: '#f97316',
    badge: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30',
    labelPt: 'Substancial',
  },
  HIGH: {
    stroke: '#ef4444',
    badge: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30',
    labelPt: 'Alta Similaridade',
  },
};

const FALLBACK_DOCUMENTS = [
  {
    name: 'Texto Base (Original)',
    text: 'O detector de plágio utiliza o modelo de espaço vetorial com ponderação TF-IDF e similaridade de cossenos para medir a proximidade semântica entre documentos acadêmicos.',
  },
  {
    name: 'Paráfrase Suspeita',
    text: 'Um sistema detector de plágio aplica o modelo de espaço vetorial com pesos TF-IDF e cálculo de similaridade de cossenos para avaliar a proximidade entre documentos acadêmicos.',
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

export default function PlagiarismLab() {
  const [presets, setPresets] = useState([]);
  const [documents, setDocuments] = useState(FALLBACK_DOCUMENTS);
  const [language, setLanguage] = useState('portuguese');
  const [smoothIdf, setSmoothIdf] = useState(true);
  const [topK, setTopK] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    fetchPlagiarismPresets()
      .then((data) => {
        if (!active || !data?.presets?.length) return;
        setPresets(data.presets);
        const initial = data.presets[0];
        setDocuments(initial.documents);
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
    setDocuments(preset.documents.map((d) => ({ ...d })));
    setLanguage(preset.language);
    setError('');
    setResult(null);
  };

  const handleDocChange = (index, field, value) => {
    setDocuments((prev) =>
      prev.map((doc, i) => (i === index ? { ...doc, [field]: value } : doc))
    );
  };

  const handleUploadTxt = async (index, file) => {
    if (!file) return;
    const text = await file.text();
    setDocuments((prev) =>
      prev.map((doc, i) =>
        i === index ? { name: file.name.replace(/\.txt$/i, ''), text } : doc
      )
    );
  };

  const handleAddCandidate = () => {
    if (documents.length >= 6) return;
    setDocuments((prev) => [
      ...prev,
      { name: `Documento Comparado ${prev.length}`, text: '' },
    ]);
  };

  const handleRemoveCandidate = (index) => {
    if (documents.length <= 2 || index === 0) return;
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAnalyze = async (e) => {
    e?.preventDefault();
    setError('');

    const cleaned = documents.map((d, idx) => ({
      name: d.name.trim() || (idx === 0 ? 'Documento Base' : `Documento ${idx}`),
      text: d.text.trim(),
    }));

    if (cleaned.some((d) => !d.text)) {
      setError('Preencha o texto de todos os documentos antes de executar a análise TF-IDF.');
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
      setError(err.message || 'Erro ao executar análise TF-IDF.');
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
            Modelo de Espaço Vetorial · TF-IDF + Similaridade de Cossenos
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Detector de Plágio por Álgebra Linear
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Compare um documento base contra um ou mais textos candidatos usando cálculo manual de{' '}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
              TF × IDF
            </code>
            , produto escalar e norma Euclidiana L2.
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
        {/* Parameters Toolbar */}
        <div className="rounded-2xl p-4 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Idioma (Stopwords):</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="portuguese">Português</option>
                <option value="english">English</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Top-K Termos:</span>
              <input
                type="number"
                min="1"
                max="200"
                placeholder="Todos"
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
              <span>Smooth IDF (+1)</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddCandidate}
              disabled={documents.length >= 6}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 disabled:opacity-40 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Adicionar Documento
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm disabled:opacity-60 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Calculando Vetores...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analisar Similaridade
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
              key={idx}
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
                    onChange={(e) => handleDocChange(idx, 'name', e.target.value)}
                    className="w-full bg-transparent font-bold text-sm text-slate-900 dark:text-white focus:outline-none border-b border-transparent focus:border-indigo-500"
                  />
                  {idx === 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
                      Base
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <label
                    className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                    title="Carregar arquivo .txt"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept=".txt,text/plain"
                      className="hidden"
                      onChange={(e) => handleUploadTxt(idx, e.target.files?.[0])}
                    />
                  </label>
                  {idx > 0 && documents.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCandidate(idx)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                      title="Remover documento"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <textarea
                rows={5}
                value={doc.text}
                onChange={(e) => handleDocChange(idx, 'text', e.target.value)}
                placeholder={
                  idx === 0
                    ? 'Cole aqui o texto original de referência...'
                    : 'Cole aqui o texto candidato para verificar similaridade...'
                }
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
              Resultados da Comparação Vetorial
            </h2>
            <span className="text-xs font-mono px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              Vocabulário: {result.vocabulary_size} termos únicos · Smooth IDF:{' '}
              {result.smooth_idf ? 'Ativo' : 'Clássico'}
            </span>
          </div>

          {/* Pairwise Comparisons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.comparisons.map((comp) => {
              const tier = TIER_STYLES[comp.level] || TIER_STYLES.MINIMAL;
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
                          {tier.labelPt} ({comp.level})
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
                      Termos Compartilhados de Maior Peso TF-IDF ({comp.shared_terms.length})
                    </span>
                    {comp.shared_terms.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Nenhum termo relevante em comum após filtragem de stopwords.
                      </p>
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
              Principais Termos TF-IDF por Documento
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
                        {doc.unique_terms} termos
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {doc.top_terms.map((t) => (
                        <div key={t.term} className="space-y-0.5">
                          <div className="flex justify-between text-[11px] font-mono">
                            <span className="text-slate-700 dark:text-slate-300">{t.term}</span>
                            <span className="text-indigo-600 dark:text-indigo-400">
                              {t.weight.toFixed(3)}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                              style={{ width: `${Math.max(8, (t.weight / maxWeight) * 100)}%` }}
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
