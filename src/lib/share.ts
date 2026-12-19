import type { Lang } from './strings';
import type { Gig } from './types';

export const PUBLIC_BASE_URL = 'https://khadma-oran.web.app';

/**
 * Builds a clean canonical URL for sharing a job listing.
 * Falls back to the production web origin when called outside a browser.
 */
export function buildJobShareUrl(gigId: string, origin?: string): string {
  const safeOrigin =
    origin && /^https?:\/\//i.test(origin) ? origin.replace(/\/+$/, '') : PUBLIC_BASE_URL;
  return `${safeOrigin}/gig/${encodeURIComponent(gigId)}`;
}

export interface JobShareTextParams {
  gig: Pick<
    Gig,
    'id' | 'title' | 'companyName' | 'neighborhood' | 'city' | 'employmentType' | 'isRemote' | 'payMin' | 'payMax'
  >;
  cityLabel?: string;
  neighborhoodLabel: string;
  employmentLabel?: string;
  remoteLabel?: string;
  payLabel: string;
  url: string;
  lang: Lang;
}

/**
 * Generates a privacy-safe, ready-to-paste WhatsApp/Facebook caption for a job.
 * Intentionally excludes any employer phone number, email, or UID so all
 * candidate contact continues to flow through the rate-limited contact gateway.
 */
export function buildJobShareText(params: JobShareTextParams): string {
  const { gig, cityLabel, neighborhoodLabel, employmentLabel, remoteLabel, payLabel, url, lang } =
    params;

  const titleLine = gig.companyName?.trim()
    ? `📢 ${gig.title.trim()} — ${gig.companyName.trim()}`
    : `📢 ${gig.title.trim()}`;

  const locationParts: string[] = [];
  if (cityLabel?.trim()) locationParts.push(cityLabel.trim());
  if (neighborhoodLabel.trim()) locationParts.push(neighborhoodLabel.trim());
  const remoteSuffix = gig.isRemote && remoteLabel?.trim() ? ` (${remoteLabel.trim()})` : '';
  const locationLine = `📍 ${locationParts.join(' · ')}${remoteSuffix}`;

  const detailParts: string[] = [];
  if (employmentLabel?.trim()) detailParts.push(`💼 ${employmentLabel.trim()}`);
  if (payLabel.trim()) detailParts.push(`💰 ${payLabel.trim()}`);
  const detailLine = detailParts.join(' · ');

  const ctaLine =
    lang === 'ar'
      ? `👉 قدّم مجاناً عبر خدامة: ${url}`
      : `👉 Postuler gratuitement sur KHADMA : ${url}`;

  return [titleLine, locationLine, detailLine, ctaLine].filter(Boolean).join('\n');
}

/**
 * Builds a direct WhatsApp share intent URL (`https://wa.me/?text=...`).
 */
export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
