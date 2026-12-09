import React from 'react';
import { Loader2, Play, SlidersHorizontal } from 'lucide-react';

export const MAX_EVAL_BUDGET = 150000;

export default function TspControlsPanel({
  populationSize,
  setPopulationSize,
  generations,
  setGenerations,
  mutationRate,
  setMutationRate,
  fitnessMethod,
  setFitnessMethod,
  selectionMethod,
  setSelectionMethod,
  replacementMethod,
  setReplacementMethod,
  seed,
  setSeed,
  loading,
  onRun,
  t,
}) {
  const evalBudget = populationSize * generations;
  const overBudget = evalBudget > MAX_EVAL_BUDGET;

  return (
    <aside className="lg:col-span-4 rounded-2xl p-5 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-5">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <SlidersHorizontal className="w-4 h-4 text-emerald-500" />
        <h2 className="font-bold text-sm uppercase tracking-wider text-slate-900 dark:text-white">
          {t.tspControlsTitle}
        </h2>
      </div>

      {/* Sliders */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">{t.tspPopulation}</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
              {populationSize}
            </span>
          </div>
          <input
            type="range"
            min={20}
            max={300}
            step={10}
            value={populationSize}
            onChange={(e) => setPopulationSize(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">{t.tspGenerations}</span>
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
          <div
            className={`flex justify-between text-[11px] font-mono ${
              overBudget ? 'text-red-500 font-bold' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <span>{t.tspBudgetLabel}:</span>
            <span>
              {evalBudget.toLocaleString()} / {MAX_EVAL_BUDGET.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">{t.tspMutation}</span>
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

      {/* 3 SPOINOC Combinatorial Enhancements */}
      <div className="space-y-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
            {t.tspFitnessTitle}
          </span>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950/70">
            {[
              { id: 'translacao', label: t.tspFitnessTranslation },
              { id: 'escalonamento', label: t.tspFitnessScaling },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFitnessMethod(opt.id)}
                className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  fitnessMethod === opt.id
                    ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-sm'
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
            {t.tspSelectionTitle}
          </span>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950/70">
            {[
              { id: 'roleta', label: t.tspSelectionRoulette },
              { id: 'torneio', label: t.tspSelectionTournament },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectionMethod(opt.id)}
                className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectionMethod === opt.id
                    ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-sm'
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
            {t.tspReplacementTitle}
          </span>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950/70">
            {[
              { id: 'menos_aptos', label: t.tspReplacementElitist },
              { id: 'pais', label: t.tspReplacementGenerational },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setReplacementMethod(opt.id)}
                className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  replacementMethod === opt.id
                    ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-sm'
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
            {t.tspSeedLabel}
          </label>
          <input
            type="number"
            placeholder={t.tspSeedPlaceholder}
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            className="w-full px-3 py-2 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onRun}
        disabled={loading || overBudget}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 disabled:opacity-60 transition-all"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            {t.tspRunningBtn}
          </>
        ) : (
          <>
            <Play className="w-4 h-4" />
            {t.tspRunBtn}
          </>
        )}
      </button>
    </aside>
  );
}
