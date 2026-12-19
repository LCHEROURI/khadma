import { describe, expect, it } from 'vitest';
import {
  buildJobShareText,
  buildJobShareUrl,
  buildWhatsAppShareUrl,
  PUBLIC_BASE_URL
} from '../../src/lib/share';

describe('KHADMA job share helpers', () => {
  it('builds canonical share URLs with fallback and encoding', () => {
    expect(buildJobShareUrl('abc123', 'https://khadma-oran.web.app/')).toBe(
      'https://khadma-oran.web.app/gig/abc123'
    );
    expect(buildJobShareUrl('gig with space')).toBe(
      `${PUBLIC_BASE_URL}/gig/gig%20with%20space`
    );
    expect(buildJobShareUrl('id1', 'javascript:alert(1)')).toBe(
      `${PUBLIC_BASE_URL}/gig/id1`
    );
  });

  it('builds privacy-safe FR and AR captions without leaking phone or email PII', () => {
    const gigWithExtraFields = {
      id: 'job-42',
      title: 'Chauffeur livreur',
      companyName: 'SARL Atlas',
      neighborhood: 'Bir El Djir',
      city: 'oran',
      employmentType: 'full_time' as const,
      isRemote: false,
      payMin: 45000,
      payMax: 55000,
      // Simulate accidental PII fields passed at runtime
      phone: '+213550123456',
      contactEmail: 'secret@atlas.dz'
    };

    const frText = buildJobShareText({
      gig: gigWithExtraFields,
      cityLabel: 'Oran',
      neighborhoodLabel: 'Bir El Djir',
      employmentLabel: 'Temps plein',
      payLabel: '45 000 – 55 000 DZD',
      url: 'https://khadma-oran.web.app/gig/job-42',
      lang: 'fr'
    });

    expect(frText).toContain('Chauffeur livreur — SARL Atlas');
    expect(frText).toContain('Oran · Bir El Djir');
    expect(frText).toContain('Temps plein');
    expect(frText).toContain('45 000 – 55 000 DZD');
    expect(frText).toContain('https://khadma-oran.web.app/gig/job-42');
    expect(frText).not.toContain('213550123456');
    expect(frText).not.toContain('secret@atlas.dz');

    const arText = buildJobShareText({
      gig: { ...gigWithExtraFields, isRemote: true, companyName: undefined },
      cityLabel: 'وهران',
      neighborhoodLabel: 'بئر الجير',
      employmentLabel: 'دوام كامل',
      remoteLabel: 'عن بُعد',
      payLabel: '45 000 – 55 000 دج',
      url: 'https://khadma-oran.web.app/gig/job-42',
      lang: 'ar'
    });

    expect(arText).toContain('وهران · بئر الجير (عن بُعد)');
    expect(arText).toContain('قدّم مجاناً عبر خدامة');
    expect(arText).not.toContain('213550123456');
  });

  it('builds properly encoded WhatsApp share intent URLs', () => {
    const url = buildWhatsAppShareUrl('📢 Poste\nhttps://khadma-oran.web.app/gig/1');
    expect(url.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(url.replace('https://wa.me/?text=', ''))).toBe(
      '📢 Poste\nhttps://khadma-oran.web.app/gig/1'
    );
  });
});
