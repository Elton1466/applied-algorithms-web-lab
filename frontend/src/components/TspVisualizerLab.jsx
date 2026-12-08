import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Trophy,
  Shuffle,
  Upload,
  Download,
  Loader2,
  Route,
  SlidersHorizontal,
  Trash2,
  MousePointerClick,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { fetchTspPresets, parseTspCsv, solveTsp } from '../services/api';
import {
  buildEvolutionCsv,
  computeBounds,
  formatRouteLabels,
  generateRandomCities,
  projectCity,
  unprojectPoint,
} from '../utils/tspHelpers';

const MAP_WIDTH = 640;
const MAP_HEIGHT = 420;
const CHART_WIDTH = 640;
const CHART_HEIGHT = 210;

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

export default function TspVisualizerLab() {
  const [presets, setPresets] = useState([]);
  const [activePresetId, setActivePresetId] = useState('exemplo1');
  const [cities, setCities] = useState(FALLBACK_CITIES);
  const [editMode, setEditMode] = useState('add'); // 'add' | 'remove'

  // Genetic Algorithm Hyperparameters & 3 IFSP Improvements
  const [populationSize, setPopulationSize] = useState(80);
  const [generations, setGenerations] = useState(350);
  const [mutationRate, setMutationRate] = useState(10); // %
  const [fitnessMethod, setFitnessMethod] = useState('escalonamento');
  const [selectionMethod, setSelectionMethod] = useState('torneio');
  const [replacementMethod, setReplacementMethod] = useState('menos_aptos');
  const [seed, setSeed] = useState('');

  // Execution & Playback state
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

  // Playback loop across keyframed generations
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

  const handleSelectPreset = (preset) => {
    setActivePresetId(preset.id);
    setCities(preset.cities.map((c) => ({ ...c })));
    setResult(null);
    setFrameIndex(0);
    setIsPlaying(false);
    setError('');
  };

  const handleGenerateRandom = () => {
    setActivePresetId('custom');
    setCities(generateRandomCities(16));
    setResult(null);
    setFrameIndex(0);
    setIsPlaying(false);
    setError('');
  };

  const handleUploadCsv = async (file) => {
    if (!file) return;
    setError('');
    try {
      const text = await file.text();
      const data = await parseTspCsv(text);
      setActivePresetId('csv');
      setCities(data.cities);
      setResult(null);
      setFrameIndex(0);
      setIsPlaying(false);
    } catch (err) {
      setError(err.message || 'Falha ao importar CSV de cidades.');
    }
  };

  const handleCanvasClick = (e) => {
    if (editMode !== 'add' || !svgRef.current) return;
    if (cities.length >= 45) {
      setError('Limite máximo de 45 cidades no canvas interativo.');
      return;
    }
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = MAP_WIDTH / rect.width;
    const scaleY = MAP_HEIGHT / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    const coords = unprojectPoint(clickX, clickY, bounds, MAP_WIDTH, MAP_HEIGHT, 42);
    const nextId = cities.reduce((max, c) => Math.max(max, c.id), 0) + 1;

    setCities((prev) => [
      ...prev,
      { id: nextId, label: `C${nextId}`, x: coords.x, y: coords.y },
    ]);
    setActivePresetId('custom');
    setResult(null);
    setIsPlaying(false);
    setError('');
  };

  const handleRemoveCity = (e, cityId) => {
    if (editMode !== 'remove') return;
    e.stopPropagation();
    if (cities.length <= 3) {
      setError('Mantenha ao menos 3 cidades para executar o Algoritmo Genético.');
      return;
    }
    setCities((prev) => prev.filter((c) => c.id !== cityId));
    setActivePresetId('custom');
    setResult(null);
    setIsPlaying(false);
  };

  const handleRunGA = async () => {
    if (cities.length < 3) {
      setError('Adicione pelo menos 3 cidades no mapa antes de executar o AG.');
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
      setError(err.message || 'Erro ao executar Algoritmo Genético.');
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
    const csv = buildEvolutionCsv(result.history);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `evolucao_tsp_${activePresetId}_${fitnessMethod}_${selectionMethod}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Build SVG polylines for routes
  const buildRoutePoints = (route) => {
    if (!route || route.length < 2) return '';
    const closed = [...route, route[0]];
    return closed
      .map((cityIdx) => {
        const pt = projectedCities[cityIdx];
        return pt ? `${pt.x.toFixed(1)},${pt.y.toFixed(1)}` : '';
      })
      .filter(Boolean)
      .join(' ');
  };

  // Convergence chart coordinates
  const chartGeometry = useMemo(() => {
    const history = result?.history || [];
    if (history.length < 2) return null;

    const pad = { top: 18, right: 20, bottom: 28, left: 52 };
    const innerW = CHART_WIDTH - pad.left - pad.right;
    const innerH = CHART_HEIGHT - pad.top - pad.bottom;

    const maxGen = Math.max(1, history[history.length - 1].generation);
    let minVal = Infinity;
    let maxVal = -Infinity;
    for (const h of history) {
      if (h.best_distance < minVal) minVal = h.best_distance;
      if (h.mean_distance > maxVal) maxVal = h.mean_distance;
    }
    const span = Math.max(1e-4, maxVal - minVal);
    const yMin = Math.max(0, minVal - span * 0.08);
    const yMax = maxVal + span * 0.08;

    const toX = (gen) => pad.left + (gen / maxGen) * innerW;
    const toY = (val) => pad.top + innerH - ((val - yMin) / (yMax - yMin)) * innerH;

    const bestPts = history.map((h) => `${toX(h.generation).toFixed(1)},${toY(h.best_distance).toFixed(1)}`);
    const meanPts = history.map((h) => `${toX(h.generation).toFixed(1)},${toY(h.mean_distance).toFixed(1)}`);

    const areaPath = [
      `M ${bestPts[0]}`,
      ...bestPts.slice(1).map((p) => `L ${p}`),
      ...meanPts.slice().reverse().map((p) => `L ${p}`),
      'Z',
    ].join(' ');

    const active = history[frameIndex] || history[history.length - 1];
    return {
      pad,
      innerW,
      innerH,
      yMin,
      yMax,
      maxGen,
      bestLine: bestPts.join(' '),
      meanLine: meanPts.join(' '),
      areaPath,
      cursorX: toX(active.generation),
      cursorBestY: toY(active.best_distance),
      cursorMeanY: toY(active.mean_distance),
    };
  }, [result, frameIndex]);

  const handleChartClick = (e) => {
    if (!result?.history?.length || !chartGeometry) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * CHART_WIDTH;
    const ratio = Math.max(
      0,
      Math.min(1, (clickX - chartGeometry.pad.left) / chartGeometry.innerW)
    );
    const targetGen = ratio * chartGeometry.maxGen;
    let nearestIdx = 0;
    let nearestDiff = Infinity;
    result.history.forEach((h, i) => {
      const diff = Math.abs(h.generation - targetGen);
      if (diff < nearestDiff) {
        nearestDiff = diff;
        nearestIdx = i;
      }
    });
    setIsPlaying(false);
    setFrameIndex(nearestIdx);
  };

  return (
    <div className="space-y-6">
      {/* Header & Presets */}
      <div className="rounded-2xl p-5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Route className="w-3.5 h-3.5" />
            Otimização Combinatória · Algoritmo Genético (TSP)
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Visualizador Evolutivo do Caixeiro Viajante
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Experimente Translação vs. Escalonamento Linear, Roleta vs. Torneio e Substituição
            Geracional vs. Elitista e acompanhe a rota convergindo geração a geração.
          </p>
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
            Aleatório (16)
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            CSV
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => handleUploadCsv(e.target.files?.[0])}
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

      {/* Main Grid: Visualizer Left (8 cols) + Controls Right (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Route Map + Playback + Convergence Chart */}
        <div className="lg:col-span-8 space-y-5">
          {/* KPI Telemetry Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl p-3.5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Geração Exibida
              </span>
              <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                {currentFrame ? `${currentFrame.generation} / ${result.total_generations - 1}` : '—'}
              </div>
            </div>

            <div className="rounded-2xl p-3.5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Distância Atual
              </span>
              <div className="text-lg font-extrabold font-mono tabular-nums text-indigo-600 dark:text-indigo-400 mt-0.5">
                {currentFrame ? currentFrame.best_distance.toFixed(2) : '—'}
              </div>
            </div>

            <div className="rounded-2xl p-3.5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Melhor Global
              </span>
              <div className="text-lg font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-0.5">
                {result ? result.best_distance.toFixed(2) : '—'}
              </div>
            </div>

            <div className="rounded-2xl p-3.5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Redução / Tempo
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

          {/* Interactive 2D Route Canvas */}
          <div className="rounded-2xl p-4 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                <span>Mapa Espacial da Rota ({cities.length} cidades)</span>
                <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400 hidden sm:inline">
                  {editMode === 'add'
                    ? '· Clique no mapa para adicionar cidades'
                    : '· Clique em uma cidade para remover'}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {result && (
                  <button
                    type="button"
                    onClick={() => setShowInitialGhost((prev) => !prev)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                      showInitialGhost
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                    }`}
                    title="Mostrar/ocultar rota inicial da geração 0"
                  >
                    <Eye className="w-3 h-3" />
                    Rota Gen 0
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setEditMode((m) => (m === 'add' ? 'remove' : 'add'))}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                    editMode === 'remove'
                      ? 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {editMode === 'remove' ? (
                    <>
                      <Trash2 className="w-3 h-3" /> Remover Cidade
                    </>
                  ) : (
                    <>
                      <MousePointerClick className="w-3 h-3" /> + Adicionar Cidade
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden bg-slate-50 dark:bg-[#070b14] border border-slate-200 dark:border-slate-800">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                onClick={handleCanvasClick}
                className={`w-full h-auto block select-none ${
                  editMode === 'add' ? 'cursor-crosshair' : 'cursor-pointer'
                }`}
              >
                {/* Subtle Coordinate Grid */}
                <defs>
                  <pattern id="tspGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="0.6"
                      className="text-slate-200 dark:text-slate-800/80"
                    />
                  </pattern>
                </defs>
                <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#tspGrid)" />

                {/* Initial Generation 0 Ghost Tour */}
                {showInitialGhost && result?.initial_route && (
                  <polyline
                    points={buildRoutePoints(result.initial_route)}
                    fill="none"
                    stroke="#f59e0b"
                    strokeOpacity="0.28"
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                  />
                )}

                {/* Active Generation Tour */}
                {activeRoute && (
                  <polyline
                    points={buildRoutePoints(activeRoute)}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )}

                {/* City Nodes */}
                {projectedCities.map((city, idx) => {
                  const isStart = activeRoute ? activeRoute[0] === idx : idx === 0;
                  return (
                    <g
                      key={city.id}
                      onClick={(e) => handleRemoveCity(e, city.id)}
                      className={editMode === 'remove' ? 'cursor-pointer' : ''}
                    >
                      {isStart && (
                        <circle
                          cx={city.x}
                          cy={city.y}
                          r="13"
                          fill="#6366f1"
                          fillOpacity="0.22"
                        />
                      )}
                      <circle
                        cx={city.x}
                        cy={city.y}
                        r={isStart ? '7.5' : '6'}
                        fill={isStart ? '#6366f1' : '#ef4444'}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x={city.x + 9}
                        y={city.y - 8}
                        className="fill-slate-800 dark:fill-slate-200 text-[11px] font-mono font-bold"
                      >
                        {city.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Playback Controls */}
            {result && (
              <div className="space-y-2.5 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setFrameIndex((i) => Math.max(0, i - 1));
                      }}
                      className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                      title="Quadro anterior"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (frameIndex >= result.history.length - 1) setFrameIndex(0);
                        setIsPlaying((p) => !p);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {isPlaying ? 'Pausar' : 'Reproduzir'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setFrameIndex((i) => Math.min(result.history.length - 1, i + 1));
                      }}
                      className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                      title="Próximo quadro"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleJumpToBest}
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 text-xs font-semibold"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      Melhor (Gen {result.best_generation})
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-[11px] font-mono">
                      {[1, 2, 5, 10].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setPlaybackSpeed(spd)}
                          className={`px-2 py-0.5 rounded font-bold ${
                            playbackSpeed === spd
                              ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleDownloadCsv}
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
                      title="Exportar evolução em CSV"
                    >
                      <Download className="w-3.5 h-3.5" />
                      CSV
                    </button>
                  </div>
                </div>

                <input
                  type="range"
                  min={0}
                  max={Math.max(0, result.history.length - 1)}
                  value={frameIndex}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setFrameIndex(Number(e.target.value));
                  }}
                  className="w-full accent-emerald-500 cursor-pointer"
                />

                <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60 px-3 py-2 rounded-lg border border-slate-200/80 dark:border-slate-800 overflow-x-auto whitespace-nowrap">
                  <strong className="text-emerald-600 dark:text-emerald-400 mr-2">Rota:</strong>
                  {formatRouteLabels(activeRoute, cities)}
                </div>
              </div>
            )}
          </div>

          {/* Convergence Chart */}
          {chartGeometry && (
            <div className="rounded-2xl p-4 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Curva de Convergência (Clique para navegar)
                </h3>
                <div className="flex items-center gap-4 text-[11px] font-medium">
                  <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                    <span className="w-3 h-0.5 bg-emerald-500 inline-block" /> Melhor Distância (f_min)
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                    <span className="w-3 h-0.5 border-t-2 border-dashed border-amber-500 inline-block" />{' '}
                    Distância Média (f_méd)
                  </span>
                </div>
              </div>

              <svg
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                onClick={handleChartClick}
                className="w-full h-auto block cursor-pointer select-none"
              >
                {/* Y-axis reference labels */}
                {[0, 0.5, 1].map((t) => {
                  const val = chartGeometry.yMin + (1 - t) * (chartGeometry.yMax - chartGeometry.yMin);
                  const y = chartGeometry.pad.top + t * chartGeometry.innerH;
                  return (
                    <g key={t}>
                      <line
                        x1={chartGeometry.pad.left}
                        x2={CHART_WIDTH - chartGeometry.pad.right}
                        y1={y}
                        y2={y}
                        stroke="currentColor"
                        strokeDasharray="3 4"
                        className="text-slate-200 dark:text-slate-800"
                      />
                      <text
                        x={chartGeometry.pad.left - 8}
                        y={y + 3}
                        textAnchor="end"
                        className="fill-slate-500 text-[10px] font-mono"
                      >
                        {val.toFixed(1)}
                      </text>
                    </g>
                  );
                })}

                {/* Shaded Gap Between Best & Mean */}
                <path d={chartGeometry.areaPath} fill="#10b981" fillOpacity="0.1" />

                {/* Mean Distance Line */}
                <polyline
                  points={chartGeometry.meanLine}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1.75"
                  strokeDasharray="4 4"
                />

                {/* Best Distance Line */}
                <polyline
                  points={chartGeometry.bestLine}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.4"
                />

                {/* Synced Playhead Cursor */}
                <line
                  x1={chartGeometry.cursorX}
                  x2={chartGeometry.cursorX}
                  y1={chartGeometry.pad.top}
                  y2={CHART_HEIGHT - chartGeometry.pad.bottom}
                  stroke="#6366f1"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={chartGeometry.cursorX}
                  cy={chartGeometry.cursorBestY}
                  r="4.5"
                  fill="#10b981"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <circle
                  cx={chartGeometry.cursorX}
                  cy={chartGeometry.cursorMeanY}
                  r="3.5"
                  fill="#f59e0b"
                />

                {/* X-axis endpoints */}
                <text
                  x={chartGeometry.pad.left}
                  y={CHART_HEIGHT - 8}
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  Gen 0
                </text>
                <text
                  x={CHART_WIDTH - chartGeometry.pad.right}
                  y={CHART_HEIGHT - 8}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  Gen {chartGeometry.maxGen}
                </text>
              </svg>
            </div>
          )}
        </div>

        {/* Right Column: Genetic Algorithm Controls */}
        <aside className="lg:col-span-4 rounded-2xl p-5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <SlidersHorizontal className="w-4 h-4 text-emerald-500" />
            <h2 className="font-bold text-sm uppercase tracking-wider text-slate-900 dark:text-white">
              Parâmetros do Algoritmo Genético
            </h2>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">Tamanho da População</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {populationSize}
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={250}
                step={10}
                value={populationSize}
                onChange={(e) => setPopulationSize(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">Número de Gerações</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {generations}
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={1500}
                step={50}
                value={generations}
                onChange={(e) => setGenerations(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">Taxa de Mutação (Swap)</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {mutationRate}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={1}
                value={mutationRate}
                onChange={(e) => setMutationRate(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>
          </div>

          {/* 3 Improvements from SPOINOC */}
          <div className="space-y-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                1. Cálculo de Aptidão (Fitness)
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950/70">
                {[
                  { id: 'translacao', label: 'Translação' },
                  { id: 'escalonamento', label: 'Escalonamento' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFitnessMethod(opt.id)}
                    className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      fitnessMethod === opt.id
                        ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                2. Método de Seleção
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950/70">
                {[
                  { id: 'roleta', label: 'Roda da Roleta' },
                  { id: 'torneio', label: 'Torneio (K=3)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectionMethod(opt.id)}
                    className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      selectionMethod === opt.id
                        ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                3. Estratégia de Substituição
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950/70">
                {[
                  { id: 'menos_aptos', label: 'Elitista (2N→N)' },
                  { id: 'pais', label: 'Geracional' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setReplacementMethod(opt.id)}
                    className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      replacementMethod === opt.id
                        ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Seed Aleatória (Opcional)
              </label>
              <input
                type="number"
                placeholder="Ex: 42 (vazio = aleatório)"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleRunGA}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 disabled:opacity-60 transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Evoluindo População...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Executar Algoritmo Genético
              </>
            )}
          </button>
        </aside>
      </div>
    </div>
  );
}
