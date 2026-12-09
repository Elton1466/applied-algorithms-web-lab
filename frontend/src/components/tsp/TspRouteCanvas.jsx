import React from 'react';
import { Eye, MousePointerClick, Trash2 } from 'lucide-react';

export const MAP_WIDTH = 640;
export const MAP_HEIGHT = 420;

export default function TspRouteCanvas({
  svgRef,
  cities,
  projectedCities,
  result,
  activeRoute,
  editMode,
  setEditMode,
  showInitialGhost,
  setShowInitialGhost,
  onCanvasClick,
  onRemoveCity,
  t,
}) {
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

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
          <span>
            {t.tspMapTitle} ({cities.length} {t.tspCitiesUnit})
          </span>
          <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400 hidden sm:inline">
            · {editMode === 'add' ? t.tspHintAdd : t.tspHintRemove}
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
              title={t.tspGen0Title}
            >
              <Eye className="w-3 h-3" />
              {t.tspGen0Btn}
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
                <Trash2 className="w-3 h-3" /> {t.tspRemoveCity}
              </>
            ) : (
              <>
                <MousePointerClick className="w-3 h-3" /> {t.tspAddCity}
              </>
            )}
          </button>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden bg-slate-50 dark:bg-[#070b14] border border-slate-200 dark:border-slate-800">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          onClick={onCanvasClick}
          className={`w-full h-auto block select-none ${
            editMode === 'add' ? 'cursor-crosshair' : 'cursor-pointer'
          }`}
        >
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

          {projectedCities.map((city, idx) => {
            const isStart = activeRoute ? activeRoute[0] === idx : idx === 0;
            return (
              <g
                key={city.id}
                onClick={(e) => onRemoveCity(e, city.id)}
                className={editMode === 'remove' ? 'cursor-pointer' : ''}
              >
                {isStart && (
                  <circle cx={city.x} cy={city.y} r="13" fill="#6366f1" fillOpacity="0.22" />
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
    </div>
  );
}
