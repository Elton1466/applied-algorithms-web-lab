import React, { useMemo } from 'react';

const CHART_WIDTH = 640;
const CHART_HEIGHT = 210;

export default function TspConvergenceChart({ history, frameIndex, onSeekFrame, t }) {
  const chartGeometry = useMemo(() => {
    if (!history || history.length < 2) return null;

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

    const bestPts = history.map(
      (h) => `${toX(h.generation).toFixed(1)},${toY(h.best_distance).toFixed(1)}`
    );
    const meanPts = history.map(
      (h) => `${toX(h.generation).toFixed(1)},${toY(h.mean_distance).toFixed(1)}`
    );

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
  }, [history, frameIndex]);

  if (!chartGeometry) return null;

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * CHART_WIDTH;
    const ratio = Math.max(
      0,
      Math.min(1, (clickX - chartGeometry.pad.left) / chartGeometry.innerW)
    );
    const targetGen = ratio * chartGeometry.maxGen;
    let nearestIdx = 0;
    let nearestDiff = Infinity;
    history.forEach((h, i) => {
      const diff = Math.abs(h.generation - targetGen);
      if (diff < nearestDiff) {
        nearestDiff = diff;
        nearestIdx = i;
      }
    });
    onSeekFrame(nearestIdx);
  };

  return (
    <div className="rounded-2xl p-4 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          {t.tspChartTitle}
        </h3>
        <div className="flex items-center gap-4 text-[11px] font-medium">
          <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
            <span className="w-3 h-0.5 bg-emerald-500 inline-block" /> {t.tspChartBest}
          </span>
          <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-amber-500 inline-block" />{' '}
            {t.tspChartMean}
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        onClick={handleClick}
        className="w-full h-auto block cursor-pointer select-none"
      >
        {[0, 0.5, 1].map((tick) => {
          const val = chartGeometry.yMin + (1 - tick) * (chartGeometry.yMax - chartGeometry.yMin);
          const y = chartGeometry.pad.top + tick * chartGeometry.innerH;
          return (
            <g key={tick}>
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

        <path d={chartGeometry.areaPath} fill="#10b981" fillOpacity="0.1" />

        <polyline
          points={chartGeometry.meanLine}
          fill="none"
          stroke="#f59e0b"
          strokeWidth="1.75"
          strokeDasharray="4 4"
        />

        <polyline
          points={chartGeometry.bestLine}
          fill="none"
          stroke="#10b981"
          strokeWidth="2.4"
        />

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
        <circle cx={chartGeometry.cursorX} cy={chartGeometry.cursorMeanY} r="3.5" fill="#f59e0b" />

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
  );
}
