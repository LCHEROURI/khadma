export interface CityDefinition {
  id: string;
  wilayaCode: string;
  nameFr: string;
  nameAr: string;
  enabled: boolean;
  sortOrder: number;
  neighborhoods: readonly string[];
}

export interface CityOverride {
  enabled?: boolean;
  sortOrder?: number;
  neighborhoods?: string[];
}

export interface CitiesRegistryDoc {
  cities?: Record<string, CityOverride>;
  updatedAt?: unknown;
  updatedBy?: string | null;
}

export const INITIAL_LAUNCH_CITY_IDS = [
  'oran',
  'algiers',
  'constantine',
  'annaba',
  'setif',
  'saida'
] as const;

export const DEFAULT_CITY_ID = 'oran';

export const FALLBACK_NEIGHBORHOOD = 'Centre-ville';

/**
 * Canonical 58 Algerian wilayas (01–58), with the 6 initial KHADMA launch cities
 * enabled by default and the remaining 52 ready to be activated at runtime via
 * Admin (`settings/cities`) with zero code deployments.
 */
export const ALGERIA_CITIES: readonly CityDefinition[] = [
  // --- 6 Initial Launch Cities (enabled by default, ordered 1..6) ---
  {
    id: 'oran',
    wilayaCode: '31',
    nameFr: 'Oran',
    nameAr: 'وهران',
    enabled: true,
    sortOrder: 1,
    neighborhoods: [
      'Bir El Djir',
      'Es Sénia',
      'Canastel',
      'Maraval',
      'Gambetta',
      'El Hamri',
      'Ain El Turk',
      'Wahran El Jadida'
    ]
  },
  {
    id: 'algiers',
    wilayaCode: '16',
    nameFr: 'Alger',
    nameAr: 'الجزائر العاصمة',
    enabled: true,
    sortOrder: 2,
    neighborhoods: [
      'Alger Centre',
      'Bab Ezzouar',
      'Hydra',
      'El Harrach',
      'Kouba',
      'Bir Mourad Raïs',
      'Chéraga',
      'Draria'
    ]
  },
  {
    id: 'constantine',
    wilayaCode: '25',
    nameFr: 'Constantine',
    nameAr: 'قسنطينة',
    enabled: true,
    sortOrder: 3,
    neighborhoods: [
      'Constantine Centre',
      'Ali Mendjeli',
      'El Khroub',
      'Didouche Mourad',
      'Hamma Bouziane',
      'Zouaghi'
    ]
  },
  {
    id: 'annaba',
    wilayaCode: '23',
    nameFr: 'Annaba',
    nameAr: 'عنابة',
    enabled: true,
    sortOrder: 4,
    neighborhoods: [
      'Annaba Centre',
      'El Bouni',
      'Sidi Amar',
      'El Hadjar',
      'Seraïdi',
      'Berrahal'
    ]
  },
  {
    id: 'setif',
    wilayaCode: '19',
    nameFr: 'Sétif',
    nameAr: 'سطيف',
    enabled: true,
    sortOrder: 5,
    neighborhoods: [
      'Sétif Centre',
      'El Eulma',
      'Aïn Oulmène',
      'Bougaa',
      'Aïn Arnat'
    ]
  },
  {
    id: 'saida',
    wilayaCode: '20',
    nameFr: 'Saïda',
    nameAr: 'سعيدة',
    enabled: true,
    sortOrder: 6,
    neighborhoods: [
      'Saïda Centre',
      'Aïn El Hadjar',
      'Ouled Brahim',
      'Youb',
      'El Hassasna'
    ]
  },
  // --- Remaining 52 Algerian Wilayas (config-ready, disabled until Admin activates) ---
  { id: 'adrar', wilayaCode: '01', nameFr: 'Adrar', nameAr: 'أدرار', enabled: false, sortOrder: 101, neighborhoods: ['Adrar Centre'] },
  { id: 'chlef', wilayaCode: '02', nameFr: 'Chlef', nameAr: 'الشلف', enabled: false, sortOrder: 102, neighborhoods: ['Chlef Centre'] },
  { id: 'laghouat', wilayaCode: '03', nameFr: 'Laghouat', nameAr: 'الأغواط', enabled: false, sortOrder: 103, neighborhoods: ['Laghouat Centre'] },
  { id: 'oum-el-bouaghi', wilayaCode: '04', nameFr: 'Oum El Bouaghi', nameAr: 'أم البواقي', enabled: false, sortOrder: 104, neighborhoods: ['Oum El Bouaghi Centre'] },
  { id: 'batna', wilayaCode: '05', nameFr: 'Batna', nameAr: 'باتنة', enabled: false, sortOrder: 105, neighborhoods: ['Batna Centre'] },
  { id: 'bejaia', wilayaCode: '06', nameFr: 'Béjaïa', nameAr: 'بجاية', enabled: false, sortOrder: 106, neighborhoods: ['Béjaïa Centre'] },
  { id: 'biskra', wilayaCode: '07', nameFr: 'Biskra', nameAr: 'بسكرة', enabled: false, sortOrder: 107, neighborhoods: ['Biskra Centre'] },
  { id: 'bechar', wilayaCode: '08', nameFr: 'Béchar', nameAr: 'بشار', enabled: false, sortOrder: 108, neighborhoods: ['Béchar Centre'] },
  { id: 'blida', wilayaCode: '09', nameFr: 'Blida', nameAr: 'البليدة', enabled: false, sortOrder: 109, neighborhoods: ['Blida Centre'] },
  { id: 'bouira', wilayaCode: '10', nameFr: 'Bouira', nameAr: 'البويرة', enabled: false, sortOrder: 110, neighborhoods: ['Bouira Centre'] },
  { id: 'tamanrasset', wilayaCode: '11', nameFr: 'Tamanrasset', nameAr: 'تمنراست', enabled: false, sortOrder: 111, neighborhoods: ['Tamanrasset Centre'] },
  { id: 'tebessa', wilayaCode: '12', nameFr: 'Tébessa', nameAr: 'تبسة', enabled: false, sortOrder: 112, neighborhoods: ['Tébessa Centre'] },
  { id: 'tlemcen', wilayaCode: '13', nameFr: 'Tlemcen', nameAr: 'تلمسان', enabled: false, sortOrder: 113, neighborhoods: ['Tlemcen Centre'] },
  { id: 'tiaret', wilayaCode: '14', nameFr: 'Tiaret', nameAr: 'تيارت', enabled: false, sortOrder: 114, neighborhoods: ['Tiaret Centre'] },
  { id: 'tizi-ouzou', wilayaCode: '15', nameFr: 'Tizi Ouzou', nameAr: 'تيزي وزو', enabled: false, sortOrder: 115, neighborhoods: ['Tizi Ouzou Centre'] },
  { id: 'djelfa', wilayaCode: '17', nameFr: 'Djelfa', nameAr: 'الجلفة', enabled: false, sortOrder: 117, neighborhoods: ['Djelfa Centre'] },
  { id: 'jijel', wilayaCode: '18', nameFr: 'Jijel', nameAr: 'جيجل', enabled: false, sortOrder: 118, neighborhoods: ['Jijel Centre'] },
  { id: 'skikda', wilayaCode: '21', nameFr: 'Skikda', nameAr: 'سكيكدة', enabled: false, sortOrder: 121, neighborhoods: ['Skikda Centre'] },
  { id: 'sidi-bel-abbes', wilayaCode: '22', nameFr: 'Sidi Bel Abbès', nameAr: 'سيدي بلعباس', enabled: false, sortOrder: 122, neighborhoods: ['Sidi Bel Abbès Centre'] },
  { id: 'guelma', wilayaCode: '24', nameFr: 'Guelma', nameAr: 'قالمة', enabled: false, sortOrder: 124, neighborhoods: ['Guelma Centre'] },
  { id: 'medea', wilayaCode: '26', nameFr: 'Médéa', nameAr: 'المدية', enabled: false, sortOrder: 126, neighborhoods: ['Médéa Centre'] },
  { id: 'mostaganem', wilayaCode: '27', nameFr: 'Mostaganem', nameAr: 'مستغانم', enabled: false, sortOrder: 127, neighborhoods: ['Mostaganem Centre'] },
  { id: 'msila', wilayaCode: '28', nameFr: "M'Sila", nameAr: 'المسيلة', enabled: false, sortOrder: 128, neighborhoods: ["M'Sila Centre"] },
  { id: 'mascara', wilayaCode: '29', nameFr: 'Mascara', nameAr: 'معسكر', enabled: false, sortOrder: 129, neighborhoods: ['Mascara Centre'] },
  { id: 'ouargla', wilayaCode: '30', nameFr: 'Ouargla', nameAr: 'ورقلة', enabled: false, sortOrder: 130, neighborhoods: ['Ouargla Centre'] },
  { id: 'el-bayadh', wilayaCode: '32', nameFr: 'El Bayadh', nameAr: 'البيض', enabled: false, sortOrder: 132, neighborhoods: ['El Bayadh Centre'] },
  { id: 'illizi', wilayaCode: '33', nameFr: 'Illizi', nameAr: 'إليزي', enabled: false, sortOrder: 133, neighborhoods: ['Illizi Centre'] },
  { id: 'bordj-bou-arreridj', wilayaCode: '34', nameFr: 'Bordj Bou Arréridj', nameAr: 'برج بوعريريج', enabled: false, sortOrder: 134, neighborhoods: ['Bordj Bou Arréridj Centre'] },
  { id: 'boumerdes', wilayaCode: '35', nameFr: 'Boumerdès', nameAr: 'بومرداس', enabled: false, sortOrder: 135, neighborhoods: ['Boumerdès Centre'] },
  { id: 'el-tarf', wilayaCode: '36', nameFr: 'El Tarf', nameAr: 'الطارف', enabled: false, sortOrder: 136, neighborhoods: ['El Tarf Centre'] },
  { id: 'tindouf', wilayaCode: '37', nameFr: 'Tindouf', nameAr: 'تندوف', enabled: false, sortOrder: 137, neighborhoods: ['Tindouf Centre'] },
  { id: 'tissemsilt', wilayaCode: '38', nameFr: 'Tissemsilt', nameAr: 'تيسمسيلت', enabled: false, sortOrder: 138, neighborhoods: ['Tissemsilt Centre'] },
  { id: 'el-oued', wilayaCode: '39', nameFr: 'El Oued', nameAr: 'الوادي', enabled: false, sortOrder: 139, neighborhoods: ['El Oued Centre'] },
  { id: 'khenchela', wilayaCode: '40', nameFr: 'Khenchela', nameAr: 'خنشلة', enabled: false, sortOrder: 140, neighborhoods: ['Khenchela Centre'] },
  { id: 'souk-ahras', wilayaCode: '41', nameFr: 'Souk Ahras', nameAr: 'سوق أهراس', enabled: false, sortOrder: 141, neighborhoods: ['Souk Ahras Centre'] },
  { id: 'tipaza', wilayaCode: '42', nameFr: 'Tipaza', nameAr: 'تيبازة', enabled: false, sortOrder: 142, neighborhoods: ['Tipaza Centre'] },
  { id: 'mila', wilayaCode: '43', nameFr: 'Mila', nameAr: 'ميلة', enabled: false, sortOrder: 143, neighborhoods: ['Mila Centre'] },
  { id: 'ain-defla', wilayaCode: '44', nameFr: 'Aïn Defla', nameAr: 'عين الدفلى', enabled: false, sortOrder: 144, neighborhoods: ['Aïn Defla Centre'] },
  { id: 'naama', wilayaCode: '45', nameFr: 'Naâma', nameAr: 'النعامة', enabled: false, sortOrder: 145, neighborhoods: ['Naâma Centre'] },
  { id: 'ain-temouchent', wilayaCode: '46', nameFr: 'Aïn Témouchent', nameAr: 'عين تموشنت', enabled: false, sortOrder: 146, neighborhoods: ['Aïn Témouchent Centre'] },
  { id: 'ghardaia', wilayaCode: '47', nameFr: 'Ghardaïa', nameAr: 'غرداية', enabled: false, sortOrder: 147, neighborhoods: ['Ghardaïa Centre'] },
  { id: 'relizane', wilayaCode: '48', nameFr: 'Relizane', nameAr: 'غليزان', enabled: false, sortOrder: 148, neighborhoods: ['Relizane Centre'] },
  { id: 'timimoun', wilayaCode: '49', nameFr: 'Timimoun', nameAr: 'تيميمون', enabled: false, sortOrder: 149, neighborhoods: ['Timimoun Centre'] },
  { id: 'bordj-badji-mokhtar', wilayaCode: '50', nameFr: 'Bordj Badji Mokhtar', nameAr: 'برج باجي مختار', enabled: false, sortOrder: 150, neighborhoods: ['Bordj Badji Mokhtar Centre'] },
  { id: 'ouled-djellal', wilayaCode: '51', nameFr: 'Ouled Djellal', nameAr: 'أولاد جلال', enabled: false, sortOrder: 151, neighborhoods: ['Ouled Djellal Centre'] },
  { id: 'beni-abbes', wilayaCode: '52', nameFr: 'Béni Abbès', nameAr: 'بني عباس', enabled: false, sortOrder: 152, neighborhoods: ['Béni Abbès Centre'] },
  { id: 'in-salah', wilayaCode: '53', nameFr: 'In Salah', nameAr: 'عين صالح', enabled: false, sortOrder: 153, neighborhoods: ['In Salah Centre'] },
  { id: 'in-guezzam', wilayaCode: '54', nameFr: 'In Guezzam', nameAr: 'عين قزام', enabled: false, sortOrder: 154, neighborhoods: ['In Guezzam Centre'] },
  { id: 'touggourt', wilayaCode: '55', nameFr: 'Touggourt', nameAr: 'تقرت', enabled: false, sortOrder: 155, neighborhoods: ['Touggourt Centre'] },
  { id: 'djanet', wilayaCode: '56', nameFr: 'Djanet', nameAr: 'جانت', enabled: false, sortOrder: 156, neighborhoods: ['Djanet Centre'] },
  { id: 'el-mghair', wilayaCode: '57', nameFr: "El M'Ghair", nameAr: 'المغير', enabled: false, sortOrder: 157, neighborhoods: ["El M'Ghair Centre"] },
  { id: 'el-meniaa', wilayaCode: '58', nameFr: 'El Meniaa', nameAr: 'المنيعة', enabled: false, sortOrder: 158, neighborhoods: ['El Meniaa Centre'] }
] as const;

const CITY_BY_ID = new Map<string, CityDefinition>(ALGERIA_CITIES.map((c) => [c.id, c]));

export function getBaseCityById(cityId: string | null | undefined): CityDefinition | null {
  if (!cityId) return null;
  return CITY_BY_ID.get(cityId.trim().toLowerCase()) ?? null;
}

export function resolveCitiesCatalog(overrides?: Record<string, CityOverride> | null): CityDefinition[] {
  return ALGERIA_CITIES.map((base) => {
    const ov = overrides?.[base.id];
    if (!ov) return base;
    const neighborhoods =
      Array.isArray(ov.neighborhoods) && ov.neighborhoods.length > 0
        ? ov.neighborhoods.filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
        : base.neighborhoods;
    return {
      ...base,
      enabled: typeof ov.enabled === 'boolean' ? ov.enabled : base.enabled,
      sortOrder: typeof ov.sortOrder === 'number' && Number.isFinite(ov.sortOrder) ? ov.sortOrder : base.sortOrder,
      neighborhoods: neighborhoods.length > 0 ? neighborhoods : base.neighborhoods
    };
  }).sort((a, b) => a.sortOrder - b.sortOrder || a.wilayaCode.localeCompare(b.wilayaCode));
}

export function getEnabledCities(overrides?: Record<string, CityOverride> | null): CityDefinition[] {
  return resolveCitiesCatalog(overrides).filter((c) => c.enabled);
}

export function resolveCityById(
  cityId: string | null | undefined,
  overrides?: Record<string, CityOverride> | null
): CityDefinition | null {
  if (!cityId) return null;
  const normalized = cityId.trim().toLowerCase();
  return resolveCitiesCatalog(overrides).find((c) => c.id === normalized) ?? null;
}

export function isNeighborhoodValidForCity(
  city: CityDefinition,
  neighborhood: string
): boolean {
  const trimmed = neighborhood.trim();
  if (!trimmed || trimmed.length > 80) return false;
  return city.neighborhoods.includes(trimmed) || trimmed === FALLBACK_NEIGHBORHOOD;
}

export function getCityDisplayName(city: CityDefinition, lang: 'fr' | 'ar'): string {
  return lang === 'ar' ? city.nameAr : city.nameFr;
}
