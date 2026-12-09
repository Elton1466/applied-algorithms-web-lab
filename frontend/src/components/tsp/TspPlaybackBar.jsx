import React from 'react';
import { Download, Pause, Play, SkipBack, SkipForward, Trophy } from 'lucide-react';
import { formatRouteLabels } from '../../utils/tspHelpers';

export default function TspPlaybackBar({
  result,
  cities,
  activeRoute,
  frameIndex,
  setFrameIndex,
  isPlaying,
  setIsPlaying,
  playbackSpeed,
  setPlaybackSpeed,
  onJumpToBest,
  onDownloadCsv,
  t,
}) {
  if (!result) return null;

  return (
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
            title={t.tspPrevFrame}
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
            {isPlaying ? t.tspPause : t.tspPlay}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setFrameIndex((i) => Math.min(result.history.length - 1, i + 1));
            }}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
            title={t.tspNextFrame}
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onJumpToBest}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 text-xs font-semibold"
          >
            <Trophy className="w-3.5 h-3.5" />
            {t.tspBestBtn} (Gen {result.best_generation})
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
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onDownloadCsv}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
            title={t.tspExportCsvTitle}
          >
            <Download className="w-3.5 h-3.5" />
            {t.tspCsvBtn}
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
        <strong className="text-emerald-600 dark:text-emerald-400 mr-2">{t.tspRouteLabel}</strong>
        {formatRouteLabels(activeRoute, cities)}
      </div>
    </div>
  );
}
