import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_CITY_ID,
  getEnabledCities,
  resolveCitiesCatalog,
  type CityDefinition,
  type CityOverride
} from './cities';
import { getCitiesRegistry } from './db';

const STORAGE_KEY = 'khadma-city';

export interface CityContextValue {
  allCities: CityDefinition[];
  enabledCities: CityDefinition[];
  selectedCityId: string; // 'all' or a canonical city id (e.g., 'oran')
  selectedCity: CityDefinition | null;
  setSelectedCityId: (cityId: string) => void;
  refreshCities: () => Promise<void>;
}

const CityContext = createContext<CityContextValue | null>(null);

function readSavedCity(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)?.trim().toLowerCase();
    if (saved) return saved;
  } catch {
    // Ignore storage unavailability
  }
  return DEFAULT_CITY_ID;
}

export function CityProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Record<string, CityOverride> | null>(null);
  const [selectedCityId, setSelectedCityIdState] = useState<string>(readSavedCity);

  const loadCities = useCallback(async (bypassCache = false) => {
    try {
      const reg = await getCitiesRegistry({ bypassCache });
      if (reg?.cities) {
        setOverrides(reg.cities);
      }
    } catch {
      // Fall back cleanly to bundled 58-wilaya defaults (6 active launch cities)
    }
  }, []);

  useEffect(() => {
    void loadCities(false);
  }, [loadCities]);

  const allCities = useMemo(() => resolveCitiesCatalog(overrides), [overrides]);
  const enabledCities = useMemo(() => getEnabledCities(overrides), [overrides]);

  const setSelectedCityId = useCallback((nextId: string) => {
    const normalized = nextId.trim().toLowerCase() || DEFAULT_CITY_ID;
    setSelectedCityIdState(normalized);
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage unavailability
    }
  }, []);

  const selectedCity = useMemo(() => {
    if (selectedCityId === 'all') return null;
    return enabledCities.find((c) => c.id === selectedCityId) ?? enabledCities[0] ?? null;
  }, [enabledCities, selectedCityId]);

  const value = useMemo<CityContextValue>(
    () => ({
      allCities,
      enabledCities,
      selectedCityId: selectedCityId === 'all' ? 'all' : (selectedCity?.id ?? DEFAULT_CITY_ID),
      selectedCity,
      setSelectedCityId,
      refreshCities: () => loadCities(true)
    }),
    [allCities, enabledCities, selectedCityId, selectedCity, setSelectedCityId, loadCities]
  );

  return <CityContext.Provider value={value}>{children}</CityContext.Provider>;
}

export function useCities(): CityContextValue {
  const ctx = useContext(CityContext);
  if (!ctx) {
    throw new Error('useCities must be used within CityProvider');
  }
  return ctx;
}
