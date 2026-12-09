import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildEvolutionCsv,
  computeBounds,
  formatRouteLabels,
  generateRandomCities,
  projectCity,
  unprojectPoint,
} from '../src/utils/tspHelpers.js';

test('projectCity and unprojectPoint invert cleanly inside bounds', () => {
  const cities = [
    { id: 1, label: 'C1', x: 0, y: 0 },
    { id: 2, label: 'C2', x: 10, y: 20 },
  ];
  const bounds = computeBounds(cities);
  const projected = projectCity(cities[1], bounds, 600, 400, 40);
  const restored = unprojectPoint(projected.x, projected.y, bounds, 600, 400, 40);

  assert.ok(Math.abs(restored.x - 10) < 0.05);
  assert.ok(Math.abs(restored.y - 20) < 0.05);
});

test('formatRouteLabels closes the Hamiltonian cycle', () => {
  const cities = [
    { id: 1, label: 'C1', x: 1, y: 1 },
    { id: 2, label: 'C2', x: 2, y: 2 },
    { id: 3, label: 'C3', x: 3, y: 3 },
  ];
  assert.equal(formatRouteLabels([2, 0, 1], cities), 'C3 → C1 → C2 → C3');
});

test('buildEvolutionCsv formats English and Portuguese headers properly', () => {
  const sample = [
    {
      generation: 0,
      best_distance: 25.4,
      mean_distance: 31.2,
      worst_distance: 40.0,
      std_dev: 3.1,
      max_fitness: 14.6,
      best_route: [0, 1, 2],
    },
  ];
  const enLines = buildEvolutionCsv(sample, 'en').split('\n');
  assert.equal(enLines.length, 2);
  assert.match(enLines[0], /^Generation,Best_Distance/);
  assert.match(enLines[1], /^0,25\.4,31\.2,40,3\.1,14\.6,"\[0, 1, 2\]"$/);

  const ptLines = buildEvolutionCsv(sample, 'pt').split('\n');
  assert.match(ptLines[0], /^Geracao,Melhor_Distancia/);
});

test('generateRandomCities respects count bounds', () => {
  const generated = generateRandomCities(12);
  assert.equal(generated.length, 12);
  assert.equal(generated[0].label, 'C1');
  assert.equal(generated[11].label, 'C12');
});
