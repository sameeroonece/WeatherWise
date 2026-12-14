import test from 'node:test';
import assert from 'node:assert/strict';
import { generateActivityPlan } from '../src/utils/activityPlanner.js';
import {
  formatCityLocalTime,
  formatCityLocalDate,
  formatWindDirection,
  formatVisibility,
  capitalizeWords,
} from '../src/utils/formatters.js';

test('Activity Planner suggests indoor activities for rainy weather', () => {
  const plan = generateActivityPlan({
    condition: { main: 'Rain' },
    temperature: 16,
    units: 'metric',
    humidity: 88,
    wind: { speed: 18 },
  });

  assert.equal(plan.categoryLabel, 'Wet Weather Conditions');
  assert.ok(plan.activities.length > 0);
  assert.ok(plan.activities.every((a) => a.type === 'indoor'));
});

test('Activity Planner suggests outdoor activities for pleasant clear weather', () => {
  const plan = generateActivityPlan({
    condition: { main: 'Clear' },
    temperature: 22,
    units: 'metric',
    humidity: 45,
    wind: { speed: 10 },
  });

  assert.equal(plan.categoryLabel, 'Clear & Pleasant Conditions');
  assert.ok(plan.activities.length > 0);
  assert.ok(plan.activities.every((a) => a.type === 'outdoor'));
});

test('Activity Planner suggests walking activities for cloudy weather', () => {
  const plan = generateActivityPlan({
    condition: { main: 'Clouds' },
    temperature: 19,
    units: 'metric',
    humidity: 60,
    wind: { speed: 12 },
  });

  assert.equal(plan.categoryLabel, 'Cloudy & Mild Conditions');
  assert.ok(plan.activities.some((a) => a.title.toLowerCase().includes('walk')));
});

test('Formatters handle timezone offsets, wind compass, and visibility units', () => {
  // 2023-11-15T12:00:00Z + 19800s (IST +05:30) = 5:30 PM
  const timeStr = formatCityLocalTime(1700049600, 19800);
  assert.match(timeStr, /5:30\s*PM/i);

  const dateStr = formatCityLocalDate(1700049600, 19800);
  assert.match(dateStr, /Nov\s+15/);

  assert.equal(formatWindDirection(0), 'N');
  assert.equal(formatWindDirection(90), 'E');
  assert.equal(formatWindDirection(225), 'SW');
  assert.equal(formatWindDirection(null), 'N/A');

  assert.equal(formatVisibility(10000, 'metric'), '10.0 km');
  assert.equal(formatVisibility(1609.34, 'imperial'), '1.0 mi');
  assert.equal(capitalizeWords('scattered clouds'), 'Scattered Clouds');
});
