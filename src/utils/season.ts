export type Season = 'winter' | 'spring' | 'summer' | 'fall';

const SEASONS: Season[] = ['winter', 'spring', 'summer', 'fall'];

/** Current season in the US. Add ?season=fall (or any other) to the address to preview one. */
export const getSeason = (now = new Date(), search = window.location.search): Season => {
  const preview = new URLSearchParams(search).get('season') as Season;
  if (SEASONS.includes(preview)) return preview;

  // December, January and February are winter, and so on in threes.
  return SEASONS[Math.floor(((now.getMonth() + 1) % 12) / 3)];
};
