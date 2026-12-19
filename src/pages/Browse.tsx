import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { useLang } from '../lib/i18n';
import { useCities } from '../lib/cityContext';
import { getCityDisplayName } from '../lib/cities';
import { BROWSE_PAGE_SIZE, CATEGORIES, EMPLOYMENT_TYPES } from '../lib/constants';
import { getActiveGigsPage } from '../lib/db';
import { BROWSE_CACHE_TTL_MS } from '../lib/browseCache';
import { formatListingCount, formatNeighborhood } from '../lib/format';
import { filterPubliclyActiveGigs } from '../lib/expiration';
import { filterGigsByMode, type BrowseMode } from '../lib/listingType';
import {
  createBrowsePaginationController,
  type BrowsePaginationController,
  type BrowsePaginationState
} from '../lib/browsePagination';
import { countActiveFilters, filterListings } from '../lib/search';
import { Banner } from '../components/Banner';
import { GigCard } from '../components/GigCard';
import { Icon } from '../components/Icon';

type Cursor = QueryDocumentSnapshot<DocumentData>;

const INITIAL_PAGINATION_STATE: BrowsePaginationState<Cursor> = {
  gigs: [],
  lastDoc: null,
  loading: true,
  loadingMore: false,
  initialError: '',
  loadMoreError: ''
};

export function Browse({ mode = 'job' }: { mode?: BrowseMode }) {
  const { t, lang } = useLang();
  const { enabledCities, selectedCityId, setSelectedCityId } = useCities();
  const [searchParams, setSearchParams] = useSearchParams();
  const [pageState, setPageState] = useState<BrowsePaginationState<Cursor>>(INITIAL_PAGINATION_STATE);
  const [searchQuery, setSearchQuery] = useState('');
  const [cat, setCat] = useState('');
  const [empType, setEmpType] = useState('');
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [postedToday, setPostedToday] = useState(false);
  const [neigh, setNeigh] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [refreshing, setRefreshing] = useState(false);

  const urlCity = searchParams.get('city')?.trim().toLowerCase() || '';
  const activeCity = urlCity || selectedCityId;

  useEffect(() => {
    if (urlCity && urlCity !== selectedCityId) {
      setSelectedCityId(urlCity);
    }
  }, [urlCity, selectedCityId, setSelectedCityId]);

  const currentCityDef = useMemo(
    () => (activeCity === 'all' ? null : enabledCities.find((c) => c.id === activeCity) ?? null),
    [activeCity, enabledCities]
  );

  const availableNeighborhoods = useMemo(
    () => (currentCityDef ? currentCityDef.neighborhoods : []),
    [currentCityDef]
  );

  const handleCityChange = (nextCity: string) => {
    setSelectedCityId(nextCity);
    setNeigh('');
    const next = new URLSearchParams(searchParams);
    next.set('city', nextCity);
    setSearchParams(next, { replace: true });
  };

  const initialErrRef = useRef(() => t('common.loadError'));
  initialErrRef.current = () => t('common.loadError');
  const loadMoreErrRef = useRef(() => t('browse.loadMoreError'));
  loadMoreErrRef.current = () => t('browse.loadMoreError');

  const controllerRef = useRef<BrowsePaginationController | null>(null);
  const lastFetchedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      setNowMs(now);
      if (now - lastFetchedAtRef.current >= BROWSE_CACHE_TTL_MS && controllerRef.current) {
        lastFetchedAtRef.current = now;
        void controllerRef.current.refresh();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const controller = createBrowsePaginationController<Cursor>({
      fetchPage: (after, pageSize, options) => {
        lastFetchedAtRef.current = Date.now();
        return getActiveGigsPage(after, pageSize, {
          bypassCache: options?.bypassCache,
          mode,
          city: activeCity
        });
      },
      pageSize: BROWSE_PAGE_SIZE,
      getInitialErrorMessage: () => initialErrRef.current(),
      getLoadMoreErrorMessage: () => loadMoreErrRef.current(),
      onStateChange: setPageState
    });
    controllerRef.current = controller;
    void controller.loadInitial();
    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, [mode, activeCity]);

  const retryInitial = () => {
    void controllerRef.current?.loadInitial({ bypassCache: true });
  };

  const handleRefresh = async () => {
    if (refreshing || !controllerRef.current) return;
    setRefreshing(true);
    setNowMs(Date.now());
    try {
      await controllerRef.current.refresh();
    } finally {
      setRefreshing(false);
    }
  };

  const loadMore = () => {
    void controllerRef.current?.loadMore();
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setCat('');
    setEmpType('');
    setRemoteOnly(false);
    setPostedToday(false);
    setNeigh('');
  };

  const { gigs, lastDoc, loading, loadingMore, initialError, loadMoreError } = pageState;
  const activeGigs = filterPubliclyActiveGigs(gigs, nowMs);
  const modeGigs = filterGigsByMode(activeGigs, mode);
  const filtered = filterListings(
    activeGigs,
    {
      mode,
      city: activeCity,
      query: searchQuery,
      category: cat,
      employmentType: empType,
      remoteOnly,
      postedToday,
      neighborhood: neigh
    },
    nowMs
  );
  const activeFilterCount = countActiveFilters({
    query: searchQuery,
    category: cat,
    employmentType: empType,
    remoteOnly,
    postedToday,
    neighborhood: neigh
  });

  const pageTitle = mode === 'all' ? t('browse.allTitle') : t('browse.jobsTitle');
  const pageSubtitle = mode === 'all' ? t('browse.allSubtitle') : t('browse.jobsSubtitle');
  const emptyText = modeGigs.length === 0 ? t('browse.jobsEmpty') : t('browse.empty');

  return (
    <div className="page">
      <Banner />
      <h1 className="page-title">{pageTitle}</h1>
      <p className="page-subtitle">{pageSubtitle}</p>

      <div className="search-box" role="search">
        <label htmlFor="browse-search-input" className="sr-only">
          {t('browse.searchLabel')}
        </label>
        <Icon name="search" size={18} className="search-icon" />
        <input
          id="browse-search-input"
          type="search"
          className="search-input"
          value={searchQuery}
          placeholder={t('browse.searchPlaceholder')}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery.length > 0 && (
          <button
            type="button"
            className="search-clear"
            aria-label={t('browse.searchClear')}
            onClick={() => setSearchQuery('')}
          >
            ×
          </button>
        )}
      </div>

      <div className="filters">
        <label className="filter">
          <span>{t('browse.filters.cityLabel')}</span>
          <select
            aria-label={t('browse.filters.cityLabel')}
            value={activeCity}
            onChange={(e) => handleCityChange(e.target.value)}
          >
            <option value="all">{t('browse.filters.cityAll')}</option>
            {enabledCities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.wilayaCode} — {getCityDisplayName(c, lang)}
              </option>
            ))}
          </select>
        </label>

        <label className="filter">
          <span>{t('browse.filters.categoryLabel')}</span>
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">{t('browse.filters.categoryAll')}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(`categories.${c}`)}
              </option>
            ))}
          </select>
        </label>

        <label className="filter">
          <span>{t('browse.filters.employmentTypeLabel')}</span>
          <select value={empType} onChange={(e) => setEmpType(e.target.value)}>
            <option value="">{t('employmentType.all')}</option>
            {EMPLOYMENT_TYPES.map((et) => (
              <option key={et} value={et}>
                {t(`employmentType.${et}`)}
              </option>
            ))}
          </select>
        </label>

        {availableNeighborhoods.length > 0 && (
          <label className="filter">
            <span>{t('browse.filters.neighborhoodLabel')}</span>
            <select value={neigh} onChange={(e) => setNeigh(e.target.value)}>
              <option value="">{t('browse.filters.neighborhoodAll')}</option>
              {availableNeighborhoods.map((n) => (
                <option key={n} value={n}>
                  {formatNeighborhood(n, t)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="card-chips" style={{ marginBottom: '0.75rem', gap: '0.5rem' }}>
        <button
          type="button"
          className={`type-pill${postedToday ? ' active' : ''}`}
          aria-pressed={postedToday}
          onClick={() => setPostedToday((v) => !v)}
        >
          {t('browse.filters.postedToday')}
        </button>
        <button
          type="button"
          className={`type-pill${remoteOnly ? ' active' : ''}`}
          aria-pressed={remoteOnly}
          onClick={() => setRemoteOnly((v) => !v)}
        >
          {t('browse.filters.remoteOnly')}
        </button>
      </div>

      {activeFilterCount > 0 && (
        <div className="active-filters" aria-live="polite">
          <span className="active-filters-badge">
            {t('browse.filters.activeCount', { n: activeFilterCount })}
          </span>
          {searchQuery.trim() && (
            <button
              type="button"
              className="filter-pill"
              aria-label={t('browse.filters.removeAria', { label: searchQuery.trim() })}
              onClick={() => setSearchQuery('')}
            >
              <span>“{searchQuery.trim()}”</span>
              <span aria-hidden="true">×</span>
            </button>
          )}
          {cat && (
            <button
              type="button"
              className="filter-pill"
              aria-label={t('browse.filters.removeAria', { label: t(`categories.${cat}`) })}
              onClick={() => setCat('')}
            >
              <span>{t(`categories.${cat}`)}</span>
              <span aria-hidden="true">×</span>
            </button>
          )}
          {empType && (
            <button
              type="button"
              className="filter-pill"
              aria-label={t('browse.filters.removeAria', { label: t(`employmentType.${empType}`) })}
              onClick={() => setEmpType('')}
            >
              <span>{t(`employmentType.${empType}`)}</span>
              <span aria-hidden="true">×</span>
            </button>
          )}
          {neigh && (
            <button
              type="button"
              className="filter-pill"
              aria-label={t('browse.filters.removeAria', { label: formatNeighborhood(neigh, t) })}
              onClick={() => setNeigh('')}
            >
              <span>{formatNeighborhood(neigh, t)}</span>
              <span aria-hidden="true">×</span>
            </button>
          )}
          <button type="button" className="link-btn" onClick={resetAllFilters}>
            {t('browse.filters.reset')}
          </button>
        </div>
      )}

      <div className="results-bar">
        <div className="results-count" role="status" aria-live="polite">
          {formatListingCount(filtered.length, lang, t)}
        </div>
        <button
          type="button"
          className="link-btn"
          disabled={loading || refreshing}
          onClick={() => void handleRefresh()}
        >
          {refreshing ? t('common.loading') : t('browse.refresh')}
        </button>
      </div>

      {activeFilterCount > 0 && lastDoc && !loading && (
        <p className="muted small" role="status">
          {t('browse.filterPartial', { loaded: gigs.length })}
        </p>
      )}

      {loading ? (
        <p className="muted center">{t('common.loading')}</p>
      ) : initialError ? (
        <div className="empty" role="alert">
          <p>{initialError}</p>
          <button type="button" className="btn btn-primary" onClick={retryInitial}>
            {t('common.retry')}
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <Icon name="algeriaEmblem" size={34} />
          <p>{emptyText}</p>
          {activeFilterCount > 0 && modeGigs.length > 0 ? (
            <button type="button" className="btn btn-soft-green" onClick={resetAllFilters}>
              {t('browse.filters.reset')}
            </button>
          ) : (
            modeGigs.length === 0 && (
              <div className="empty-actions">
                <Link to="/employer/post" className="btn btn-primary">
                  {t('home.employerCta')}
                </Link>
                {activeCity !== 'all' && (
                  <button
                    type="button"
                    className="btn btn-soft-green"
                    onClick={() => handleCityChange('all')}
                  >
                    {t('browse.filters.cityAll')}
                  </button>
                )}
              </div>
            )
          )}
        </div>
      ) : (
        <div className="card-list">
          {filtered.map((g) => (
            <GigCard key={g.id} gig={g} />
          ))}
        </div>
      )}

      {lastDoc && !loading && !initialError && (
        <div className="center load-more">
          {loadMoreError ? (
            <div className="load-more-error" role="alert">
              <p className="form-error">{loadMoreError}</p>
              <button
                type="button"
                className="btn btn-soft-green"
                onClick={loadMore}
                disabled={loadingMore}
              >
                {loadingMore ? t('common.loading') : t('browse.loadMoreRetry')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={loadMore}
              disabled={loadingMore}
            >
              {loadingMore ? t('common.loading') : t('browse.loadMore')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
