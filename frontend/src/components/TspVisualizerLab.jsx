import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Route, Shuffle, Upload } from 'lucide-react';
import { fetchTspPresets, parseTspCsv, solveTsp } from '../services/api';
import {
  buildEvolutionCsv,
  computeBounds,
  generateRandomCities,
  projectCity,
  unprojectPoint,
} from '../utils/tspHelpers';
import TspControlsPanel, { MAX_EVAL_BUDGET } from './tsp/TspControlsPanel';
import TspConvergenceChart from './tsp/TspConvergenceChart';
import TspPlaybackBar from './tsp/TspPlaybackBar';
import TspRouteCanvas, { MAP_HEIGHT, MAP_WIDTH } from './tsp/TspRouteCanvas';

const MAX_CITIES = 60;
const MAX_CSV_BYTES = 100 * 1024;

const FALLBACK_CITIES = [
  { id: 1, label: 'C1', x: 1, y: 1 },
  { id: 2, label: 'C2', x: 1, y: 5 },
  { id: 3, label: 'C3', x: 2, y: 6 },
  { id: 4, label: 'C4', x: 2, y: 8 },
  { id: 5, label: 'C5', x: 2, y: 9 },
  { id: 6, label: 'C6', x: 3, y: 5 },
  { id: 7, label: 'C7', x: 4, y: 7 },
  { id: 8, label: 'C8', x: 5, y: 7 },
  { id: 9, label: 'C9', x: 3, y: 6 },
  { id: 10, label: 'C10', x: 2, y: 4 },
];

export default function TspVisualizerLab({ lang, t }) {
  const [presets, setPresets] = useState([]);
  const [activePresetId, setActivePresetId] = useState('exemplo1');
  const [cities, setCities] = useState(FALLBACK_CITIES);
  const [editMode, setEditMode] = useState('add');

  const [populationSize, setPopulationSize] = useState(80);
  const [generations, setGenerations] = useState(350);
  const [mutationRate, setMutationRate] = useState(10);
  const [fitnessMethod, setFitnessMethod] = useState('escalonamento');
  const [selectionMethod, setSelectionMethod] = useState('torneio');
  const [replacementMethod, setReplacementMethod] = useState('menos_aptos');
  const [seed, setSeed] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(2);
  const [showInitialGhost, setShowInitialGhost] = useState(true);

  const svgRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetchTspPresets()
      .then((data) => {
        if (!active || !data?.presets?.length) return;
        setPresets(data.presets);
        setActivePresetId(data.presets[0].id);
        setCities(data.presets[0].cities);
      })
      .catch(() => {
        // keep fallback cities
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || !result?.history?.length) return undefined;
    const intervalMs = Math.max(25, Math.round(160 / playbackSpeed));
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => {
        if (prev >= result.history.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, playbackSpeed, result]);

  const bounds = useMemo(() => computeBounds(cities), [cities]);
  const projectedCities = useMemo(
    () =>
      cities.map((city) => ({
        ...city,
        ...projectCity(city, bounds, MAP_WIDTH, MAP_HEIGHT, 42),
      })),
    [cities, bounds]
  );

  const currentFrame = result?.history?.[frameIndex] || null;
  const activeRoute = currentFrame?.best_route || result?.best_route || null;

  const resetRunState = () => {
    setResult(null);
    setFrameIndex(0);
    setIsPlaying(false);
    setError('');
  };

  const handleSelectPreset = (preset) => {
    setActivePresetId(preset.id);
    setCities(preset.cities.map((c) => ({ ...c })));
    resetRunState();
  };

  const handleGenerateRandom = () => {
    setActivePresetId('custom');
    setCities(generateRandomCities(16));
    resetRunState();
  };

  const handleUploadCsv = async (inputEl) => {
    const file = inputEl.files?.[0];
    inputEl.value = '';
    if (!file) return;
    if (file.size > MAX_CSV_BYTES) {
      setError(t.tspErrFileTooLarge);
      return;
    }
    setError('');
    try {
      const text = await file.text();
      const data = await parseTspCsv(text);
      setActivePresetId('csv');
      setCities(data.cities);
      resetRunState();
    } catch (err) {
      setError(err.message || t.tspErrCsvGeneric);
    }
  };

  const handleCanvasClick = (e) => {
    if (editMode !== 'add' || !svgRef.current) return;
    if (cities.length >= MAX_CITIES) {
      setError(t.tspErrMaxCities);
      return;
    }
    const rect = svgRef.current.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) * (MAP_WIDTH / rect.width);
    const clickY = (e.clientY - rect.top) * (MAP_HEIGHT / rect.height);

    const coords = unprojectPoint(clickX, clickY, bounds, MAP_WIDTH, MAP_HEIGHT, 42);
    const nextId = cities.reduce((max, c) => Math.max(max, c.id), 0) + 1;

    setCities((prev) => [...prev, { id: nextId, label: `C${nextId}`, x: coords.x, y: coords.y }]);
    setActivePresetId('custom');
    resetRunState();
  };

  const handleRemoveCity = (e, cityId) => {
    if (editMode !== 'remove') return;
    e.stopPropagation();
    if (cities.length <= 3) {
      setError(t.tspErrMinCities);
      return;
    }
    setCities((prev) => prev.filter((c) => c.id !== cityId));
    setActivePresetId('custom');
    resetRunState();
  };

  const handleRunGA = async () => {
    if (cities.length < 3) {
      setError(t.tspErrRunMin);
      return;
    }
    if (populationSize * generations > MAX_EVAL_BUDGET) {
      setError(t.tspErrBudget);
      return;
    }
    setError('');
    setLoading(true);
    setIsPlaying(false);

    try {
      const parsedSeed = seed.trim() !== '' ? Number(seed) : null;
      const data = await solveTsp({
        cities,
        population_size: populationSize,
        generations,
        mutation_rate: mutationRate / 100,
        fitness_method: fitnessMethod,
        selection_method: selectionMethod,
        replacement_method: replacementMethod,
        tournament_k: 3,
        seed: Number.isFinite(parsedSeed) ? parsedSeed : null,
      });
      setResult(data);
      setFrameIndex(0);
      setIsPlaying(true);
    } catch (err) {
      setError(err.message || t.tspErrRunGeneric);
    } finally {
      setLoading(false);
    }
  };

  const handleJumpToBest = () => {
    if (!result?.history?.length) return;
    setIsPlaying(false);
    let bestIdx = 0;
    for (let i = 1; i < result.history.length; i += 1) {
      if (result.history[i].best_distance < result.history[bestIdx].best_distance) {
        bestIdx = i;
      }
    }
    setFrameIndex(bestIdx);
  };

  const handleDownloadCsv = () => {
    if (!result?.history?.length) return;
    const csv = buildEvolutionCsv(result.history, lang);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tsp_evolution_${activePresetId}_${fitnessMethod}_${selectionMethod}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Presets */}
      <div className="rounded-2xl p-5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Route className="w-3.5 h-3.5" />
            {t.tspBadge}
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t.tspTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">{t.tspSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                activePresetId === preset.id
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500/50'
              }`}
            >
              {preset.name}
            </button>
          ))}
          <button
            type="button"
            onClick={handleGenerateRandom}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            {t.tspRandom}
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            {t.tspCsvBtn}
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => handleUploadCsv(e.target)}
            />
          </label>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl p-3.5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.tspKpiGen}
              </span>
              <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                {currentFrame ? `${currentFrame.generation} / ${result.total_generations - 1}` : '—'}
              </div>
            </div>

            <div className="rounded-2xl p-3.5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.tspKpiCurrent}
              </span>
              <div className="text-lg font-extrabold font-mono tabular-nums text-indigo-600 dark:text-indigo-400 mt-0.5">
                {currentFrame ? currentFrame.best_distance.toFixed(2) : '—'}
              </div>
            </div>

            <div className="rounded-2xl p-3.5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.tspKpiBest}
              </span>
              <div className="text-lg font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
                {result ? result.best_distance.toFixed(2) : '—'}
              </div>
            </div>

            <div className="rounded-2xl p-3.5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.tspKpiReduction}
              </span>
              <div className="text-lg font-extrabold font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-0.5">
                {result ? `-${result.improvement_pct.toFixed(1)}%` : '—'}
                {result && (
                  <span className="text-[11px] font-normal text-slate-500 ml-1.5">
                    ({result.elapsed_ms.toFixed(0)}ms)
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl p-4 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3">
            <TspRouteCanvas
              svgRef={svgRef}
              cities={cities}
              projectedCities={projectedCities}
              result={result}
              activeRoute={activeRoute}
              editMode={editMode}
              setEditMode={setEditMode}
              showInitialGhost={showInitialGhost}
              setShowInitialGhost={setShowInitialGhost}
              onCanvasClick={handleCanvasClick}
              onRemoveCity={handleRemoveCity}
              t={t}
            />

            <TspPlaybackBar
              result={result}
              cities={cities}
              activeRoute={activeRoute}
              frameIndex={frameIndex}
              setFrameIndex={setFrameIndex}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              playbackSpeed={playbackSpeed}
              setPlaybackSpeed={setPlaybackSpeed}
              onJumpToBest={handleJumpToBest}
              onDownloadCsv={handleDownloadCsv}
              t={t}
            />
          </div>

          <TspConvergenceChart
            history={result?.history}
            frameIndex={frameIndex}
            onSeekFrame={(idx) => {
              setIsPlaying(false);
              setFrameIndex(idx);
            }}
            t={t}
          />
        </div>

        <TspControlsPanel
          populationSize={populationSize}
          setPopulationSize={setPopulationSize}
          generations={generations}
          setGenerations={setGenerations}
          mutationRate={mutationRate}
          setMutationRate={setMutationRate}
          fitnessMethod={fitnessMethod}
          setFitnessMethod={setFitnessMethod}
          selectionMethod={selectionMethod}
          setSelectionMethod={setSelectionMethod}
          replacementMethod={replacementMethod}
          setReplacementMethod={setReplacementMethod}
          seed={seed}
          setSeed={setSeed}
          loading={loading}
          onRun={handleRunGA}
          t={t}
        />
      </div>
    </div>
  );
}
