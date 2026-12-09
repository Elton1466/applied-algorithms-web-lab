/**
 * Pure geometry and formatting helpers for the interactive TSP Genetic Algorithm visualizer.
 */

export function computeBounds(cities) {
  if (!cities || cities.length === 0) {
    return { minX: 0, maxX: 100, minY: 0, maxY: 100 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const c of cities) {
    if (c.x < minX) minX = c.x;
    if (c.x > maxX) maxX = c.x;
    if (c.y < minY) minY = c.y;
    if (c.y > maxY) maxY = c.y;
  }

  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const padX = spanX > 0 ? spanX * 0.14 : 1;
  const padY = spanY > 0 ? spanY * 0.14 : 1;

  return {
    minX: minX - padX,
    maxX: maxX + padX,
    minY: minY - padY,
    maxY: maxY + padY,
  };
}

export function projectCity(city, bounds, width, height, padding = 36) {
  const usableW = Math.max(1, width - padding * 2);
  const usableH = Math.max(1, height - padding * 2);
  const spanX = Math.max(1e-6, bounds.maxX - bounds.minX);
  const spanY = Math.max(1e-6, bounds.maxY - bounds.minY);

  const px = padding + ((city.x - bounds.minX) / spanX) * usableW;
  const py = height - padding - ((city.y - bounds.minY) / spanY) * usableH;
  return { x: px, y: py };
}

export function unprojectPoint(px, py, bounds, width, height, padding = 36) {
  const usableW = Math.max(1, width - padding * 2);
  const usableH = Math.max(1, height - padding * 2);
  const ratioX = Math.max(0, Math.min(1, (px - padding) / usableW));
  const ratioY = Math.max(0, Math.min(1, (height - padding - py) / usableH));

  const x = bounds.minX + ratioX * (bounds.maxX - bounds.minX);
  const y = bounds.minY + ratioY * (bounds.maxY - bounds.minY);
  return {
    x: Math.round(x * 100) / 100,
    y: Math.round(y * 100) / 100,
  };
}

export function generateRandomCities(count = 14) {
  const safeCount = Math.max(3, Math.min(60, Number(count) || 14));
  const cities = [];
  for (let i = 0; i < safeCount; i += 1) {
    cities.push({
      id: i + 1,
      label: `C${i + 1}`,
      x: Math.round((8 + Math.random() * 84) * 10) / 10,
      y: Math.round((8 + Math.random() * 84) * 10) / 10,
    });
  }
  return cities;
}

export function formatRouteLabels(route, cities) {
  if (!route || route.length === 0 || !cities || cities.length === 0) return '';
  const labels = route.map((idx) => cities[idx]?.label || `C${idx + 1}`);
  labels.push(labels[0]);
  return labels.join(' → ');
}

export function buildEvolutionCsv(history, lang = 'en') {
  const header =
    lang === 'pt'
      ? 'Geracao,Melhor_Distancia,Distancia_Media,Pior_Distancia,Desvio_Padrao,Maior_Aptidao,Melhor_Rota'
      : 'Generation,Best_Distance,Mean_Distance,Worst_Distance,Std_Dev,Max_Fitness,Best_Route';

  const rows = (history || []).map((frame) => {
    const routeStr = `"[${(frame.best_route || []).join(', ')}]"`;
    return [
      frame.generation,
      frame.best_distance,
      frame.mean_distance,
      frame.worst_distance,
      frame.std_dev,
      frame.max_fitness,
      routeStr,
    ].join(',');
  });
  return [header, ...rows].join('\n');
}
