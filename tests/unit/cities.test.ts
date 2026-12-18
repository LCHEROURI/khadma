import { describe, expect, it } from 'vitest';
import {
  ALGERIA_CITIES,
  FALLBACK_NEIGHBORHOOD,
  getCityDisplayName,
  getEnabledCities,
  INITIAL_LAUNCH_CITY_IDS,
  isNeighborhoodValidForCity,
  resolveCitiesCatalog,
  resolveCityById
} from '../../src/lib/cities';

describe('KHADMA Nationwide 58-Wilaya Registry', () => {
  it('contains all 58 unique Algerian wilayas (01–58) with FR and AR names', () => {
    expect(ALGERIA_CITIES).toHaveLength(58);
    const codes = new Set(ALGERIA_CITIES.map((c) => c.wilayaCode));
    const ids = new Set(ALGERIA_CITIES.map((c) => c.id));
    expect(codes.size).toBe(58);
    expect(ids.size).toBe(58);
    for (const c of ALGERIA_CITIES) {
      expect(c.nameFr.trim().length).toBeGreaterThan(0);
      expect(c.nameAr.trim().length).toBeGreaterThan(0);
    }
  });

  it('enables exactly the 6 initial launch cities in canonical order by default', () => {
    const enabled = getEnabledCities();
    expect(enabled.map((c) => c.id)).toEqual([...INITIAL_LAUNCH_CITY_IDS]);
    expect(enabled.map((c) => c.wilayaCode)).toEqual(['31', '16', '25', '23', '19', '20']);
    expect(getCityDisplayName(enabled[0], 'fr')).toBe('Oran');
    expect(getCityDisplayName(enabled[0], 'ar')).toBe('وهران');
    expect(getCityDisplayName(enabled[1], 'ar')).toBe('الجزائر العاصمة');
  });

  it('supports runtime activation of any of the remaining 52 wilayas via overrides', () => {
    const overrides = {
      tlemcen: { enabled: true, sortOrder: 7, neighborhoods: ['Tlemcen Centre', 'Mansourah'] }
    };
    const enabled = getEnabledCities(overrides);
    expect(enabled.map((c) => c.id)).toContain('tlemcen');
    const tlemcen = resolveCityById('tlemcen', overrides)!;
    expect(tlemcen.enabled).toBe(true);
    expect(isNeighborhoodValidForCity(tlemcen, 'Mansourah')).toBe(true);
    expect(isNeighborhoodValidForCity(tlemcen, FALLBACK_NEIGHBORHOOD)).toBe(true);
    expect(isNeighborhoodValidForCity(tlemcen, 'Bir El Djir')).toBe(false);
    expect(resolveCitiesCatalog(overrides)).toHaveLength(58);
  });
});
