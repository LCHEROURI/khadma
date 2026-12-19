import { filterGigsByMode, type BrowseMode } from './listingType';
import { isGigExpired } from './expiration';
import type { Gig } from './types';

export interface ListingFilterCriteria {
  mode: BrowseMode;
  query?: string;
  city?: string;
  category?: string;
  employmentType?: string;
  remoteOnly?: boolean;
  postedToday?: boolean;
  neighborhood?: string;
}

/**
 * Normalizes French accents and Arabic diacritics/letter variants for bounded
 * client-side matching across retrieved listing titles and descriptions.
 */
export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Latin combining diacritics
    .replace(/[\u064B-\u065F\u0670]/g, '') // Arabic tashkeel / harakat
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function countActiveFilters(criteria: Omit<ListingFilterCriteria, 'mode'>): number {
  let count = 0;
  if (criteria.query && criteria.query.trim().length > 0) count += 1;
  if (criteria.category) count += 1;
  if (criteria.employmentType) count += 1;
  if (criteria.remoteOnly) count += 1;
  if (criteria.postedToday) count += 1;
  if (criteria.neighborhood) count += 1;
  return count;
}

/**
 * Lightweight client-side FR ↔ AR ↔ Darja synonym groups for common Algerian
 * job titles and trades. Runs 100% locally on fetched listings (zero extra
 * Firestore reads).
 */
const RAW_SYNONYM_GROUPS: readonly (readonly string[])[] = [
  ['chauffeur', 'conducteur', 'livreur', 'livraison', 'سائق', 'شوفور', 'ليفرور', 'توصيل'],
  ['serveur', 'serveuse', 'نادل', 'نادلة', 'سارفور'],
  ['cuisinier', 'cuisiniere', 'chef', 'pizzaiolo', 'طباخ', 'طباخة', 'شيف'],
  ['peintre', 'peinture', 'دهان', 'صباغ', 'صبغ'],
  ['macon', 'maconnerie', 'btp', 'chantier', 'بناء', 'بناي', 'ماصون'],
  ['plombier', 'plomberie', 'سباك', 'بلومبي'],
  ['electricien', 'electricite', 'كهربائي', 'تريسيان'],
  ['menuisier', 'menuiserie', 'نجار'],
  ['soudeur', 'soudure', 'لحام', 'سودور'],
  ['mecanicien', 'mecanique', 'ميكانيكي', 'ميكانيسيان'],
  ['vendeur', 'vendeuse', 'commercial', 'commerce', 'بائع', 'بائعة', 'تجارة'],
  ['caissier', 'caissiere', 'caisse', 'امين صندوق', 'كيسي'],
  ['gardien', 'securite', 'vigile', 'حارس', 'أمن', 'عساس'],
  ['menage', 'nettoyage', 'تنظيف', 'منظفة', 'ميناج'],
  ['comptable', 'comptabilite', 'محاسب', 'محاسبة'],
  ['secretaire', 'assistant', 'assistante', 'receptionniste', 'سكرتير', 'سكرتيرة', 'استقبال'],
  ['infirmier', 'infirmiere', 'pharmacien', 'pharmacie', 'ممرض', 'ممرضة', 'صيدلي', 'صيدلية'],
  ['enseignant', 'enseignante', 'professeur', 'prof', 'أستاذ', 'أستاذة', 'معلم', 'معلمة', 'دروس'],
  ['coiffeur', 'coiffeuse', 'حلاق', 'حلاقة'],
  ['tailleur', 'couturier', 'couturiere', 'خياط', 'خياطة'],
  ['boulanger', 'patissier', 'خباز', 'حلواني'],
  ['boucher', 'جزار', 'بوشي'],
  ['magasinier', 'entrepot', 'stock', 'مخزني', 'مستودع'],
  ['developpeur', 'informaticien', 'informatique', 'مطور', 'مبرمج'],
  ['graphiste', 'designer', 'design', 'مصمم', 'تصميم'],
  ['teletravail', 'remote', 'عن بعد'],
  ['stage', 'stagiaire', 'تدريب', 'متربص'],
  ['journalier', 'manoeuvre', 'عامل يومي']
];

const SYNONYM_MAP: ReadonlyMap<string, readonly string[]> = (() => {
  const map = new Map<string, Set<string>>();
  for (const group of RAW_SYNONYM_GROUPS) {
    const normalized = Array.from(new Set(group.map((term) => normalizeSearchText(term)).filter(Boolean)));
    for (const term of normalized) {
      let bucket = map.get(term);
      if (!bucket) {
        bucket = new Set<string>();
        map.set(term, bucket);
      }
      for (const peer of normalized) {
        bucket.add(peer);
      }
    }
  }
  const frozen = new Map<string, readonly string[]>();
  for (const [k, v] of map.entries()) {
    frozen.set(k, Array.from(v));
  }
  return frozen;
})();

/**
 * Expands a single normalized search token with its FR ↔ AR ↔ Darja synonyms.
 */
export function expandSearchToken(normalizedToken: string): readonly string[] {
  return SYNONYM_MAP.get(normalizedToken) ?? [normalizedToken];
}

/**
 * Applies strict listing-type separation first, then bounded client-side
 * filtering by category, neighborhood, and normalized multi-token text search
 * (with FR/AR/Darja synonym expansion) over title, description, neighborhood,
 * and companyName.
 */
export function filterListings(
  gigs: readonly Gig[],
  criteria: ListingFilterCriteria,
  nowMs = Date.now()
): Gig[] {
  const modeGigs = filterGigsByMode(gigs, criteria.mode);
  const tokens = normalizeSearchText(criteria.query ?? '')
    .split(' ')
    .filter(Boolean);

  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  return modeGigs.filter((g) => {
    if (isGigExpired(g, nowMs)) return false;
    if (criteria.city && criteria.city !== 'all' && (g.city ?? 'oran') !== criteria.city) return false;
    if (criteria.category && g.category !== criteria.category) return false;
    if (criteria.employmentType && (g.employmentType ?? 'full_time') !== criteria.employmentType) {
      return false;
    }
    if (criteria.remoteOnly && !g.isRemote) return false;
    if (criteria.postedToday) {
      const createdMs = g.createdAt?.seconds ? g.createdAt.seconds * 1000 : 0;
      if (!createdMs || nowMs - createdMs > ONE_DAY_MS) return false;
    }
    if (criteria.neighborhood && g.neighborhood !== criteria.neighborhood) return false;
    if (tokens.length === 0) return true;

    const haystack = normalizeSearchText(
      `${g.title} ${g.description} ${g.neighborhood} ${g.companyName ?? ''}`
    );
    return tokens.every((token) =>
      expandSearchToken(token).some((variant) => haystack.includes(variant))
    );
  });
}
