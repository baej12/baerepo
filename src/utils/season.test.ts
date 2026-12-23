import { expect, test } from 'vitest';
import { getSeason } from './season';

test.each([
  [11, 'winter'], [0, 'winter'], [1, 'winter'],
  [2, 'spring'], [4, 'spring'],
  [5, 'summer'], [7, 'summer'],
  [8, 'fall'], [10, 'fall'],
])('month index %i is %s', (month, season) => {
  expect(getSeason(new Date(2026, month, 15), '')).toBe(season);
});

test('the address can preview a season, and nonsense is ignored', () => {
  const july = new Date(2026, 6, 15);
  expect(getSeason(july, '?season=fall')).toBe('fall');
  expect(getSeason(july, '?season=monsoon')).toBe('summer');
});
