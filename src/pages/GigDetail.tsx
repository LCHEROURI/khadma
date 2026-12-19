import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useLang } from '../lib/i18n';
import { getGig, isSaved, toggleSaved } from '../lib/db';
import { getCityDisplayName, resolveCityById } from '../lib/cities';
import { formatNeighborhood, formatPay, timeAgo } from '../lib/format';
import { isGigExpired } from '../lib/expiration';
import { buildJobShareText, buildJobShareUrl, buildWhatsAppShareUrl } from '../lib/share';
import type { Gig } from '../lib/types';
import { Banner } from '../components/Banner';
import { ContactButtons } from '../components/ContactButtons';
import { ReportSheet } from '../components/ReportSheet';
import { Icon } from '../components/Icon';

interface GigDetailNavState {
  justPosted?: boolean;
  pendingModeration?: boolean;
}

export function GigDetail() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { t, lang } = useLang();
  const [gig, setGig] = useState<Gig | null>(null);
  const [missing, setMissing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [justPosted, setJustPosted] = useState(false);
  const [showPostShareCard, setShowPostShareCard] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<'link' | 'caption' | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setMissing(false);
    setGig(null);
    getGig(id)
      .then((g) => {
        if (!active) return;
        if (!g) setMissing(true);
        else {
          setGig(g);
          setSaved(isSaved(g.id));
        }
      })
      .catch(() => {
        if (active) setMissing(true);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    const routeState = (location.state as GigDetailNavState | null) ??
      (window.history.state as { usr?: GigDetailNavState } | null)?.usr;
    if (!routeState?.justPosted) return;
    setJustPosted(true);
    if (!routeState.pendingModeration) {
      setShowPostShareCard(true);
    }
    const timer = window.setTimeout(() => setJustPosted(false), 5000);
    return () => window.clearTimeout(timer);
  }, [location.state]);

  useEffect(() => {
    if (!shareFeedback) return;
    const timer = window.setTimeout(() => setShareFeedback(null), 2500);
    return () => window.clearTimeout(timer);
  }, [shareFeedback]);

  if (missing) {
    return (
      <div className="page">
        <p className="muted center">{t('common.error')}</p>
        <div className="center">
          <Link to="/" className="btn btn-primary">{t('detail.back')}</Link>
        </div>
      </div>
    );
  }

  if (!gig) {
    return (
      <div className="page">
        <p className="muted center">{t('common.loading')}</p>
      </div>
    );
  }

  const hidden = gig.status === 'hidden';
  const removed = gig.status === 'removed';
  const expired = gig.status === 'expired' || isGigExpired(gig, nowMs);
  const canContact = gig.status === 'active' && !expired;

  const cityDef = resolveCityById(gig.city ?? 'oran');
  const cityLabel = cityDef ? getCityDisplayName(cityDef, lang) : undefined;
  const neighborhoodLabel = formatNeighborhood(gig.neighborhood, t);
  const employmentLabel = gig.employmentType ? t(`employmentType.${gig.employmentType}`) : undefined;
  const payLabel = formatPay(gig.payMin, gig.payMax, t('common.currency'));
  const shareUrl = buildJobShareUrl(gig.id, window.location.origin);
  const shareText = buildJobShareText({
    gig,
    cityLabel,
    neighborhoodLabel,
    employmentLabel,
    remoteLabel: gig.isRemote ? t('employmentType.remote') : undefined,
    payLabel,
    url: shareUrl,
    lang
  });
  const waShareUrl = buildWhatsAppShareUrl(shareText);

  const handleShare = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: gig.title,
          text: shareText,
          url: shareUrl
        });
        return;
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareText);
        setShareFeedback('link');
        return;
      } catch {
        // Fall through to WhatsApp share intent
      }
    }
    window.open(waShareUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyCaption = async () => {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareText);
        setShareFeedback('caption');
        return;
      } catch {
        // Fall through to WhatsApp share intent
      }
    }
    window.open(waShareUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="page">
      <Link to="/jobs" className="back-link">
        <Icon name="arrowLeft" size={18} />
        {t('detail.back')}
      </Link>
      {justPosted && <div className="toast">{t('post.success')}</div>}
      <Banner />

      {showPostShareCard && canContact && (
        <section className="share-post-card" aria-label={t('share.postCardTitle')}>
          <div className="share-post-head">
            <div>
              <h2 className="share-post-title">{t('share.postCardTitle')}</h2>
              <p className="share-post-hint">{t('share.postCardHint')}</p>
            </div>
            <button
              type="button"
              className="btn-icon-close"
              aria-label={t('common.close')}
              onClick={() => setShowPostShareCard(false)}
            >
              ×
            </button>
          </div>
          <div className="share-post-actions">
            <button type="button" className="btn btn-primary" onClick={() => void handleCopyCaption()}>
              <Icon name={shareFeedback === 'caption' ? 'check' : 'copy'} size={17} />
              {shareFeedback === 'caption' ? t('share.captionCopied') : t('share.copyCaption')}
            </button>
            <a
              className="btn btn-wa"
              href={waShareUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="whatsapp" size={17} />
              {t('share.whatsappButton')}
            </a>
          </div>
        </section>
      )}

      <div className="detail-card">
        <div className="card-chips">
          <span className={`chip chip-type-${gig.listingType ?? 'legacy'}`}>
            {t(`listingType.${gig.listingType ?? 'legacy'}`)}
          </span>
          <span className="chip">{t(`categories.${gig.category}`)}</span>
          {employmentLabel && <span className="chip">{employmentLabel}</span>}
          {cityLabel && <span className="chip">{cityLabel}</span>}
          <span className="chip chip-neigh">{neighborhoodLabel}</span>
          {gig.isRemote && <span className="chip">{t('employmentType.remote')}</span>}
          {gig.isSample && <span className="chip chip-sample">{t('gig.sampleBadge')}</span>}
          {gig.verified && (
            <span className="verified">
              <Icon name="shield" size={13} />
              {t('gig.verifiedBadge')}
            </span>
          )}
        </div>
        <h1 className="detail-title">{gig.title}</h1>
        {gig.companyName && <div className="detail-company">{gig.companyName}</div>}
        <div className="detail-pay">{payLabel}</div>
        <p className="detail-desc">{gig.description}</p>
        <div className="detail-meta">{timeAgo(gig, t)}</div>

        {hidden && <div className="status-note">{t('detail.statusHiddenNote')}</div>}
        {removed && <div className="status-note">{t('detail.statusRemovedNote')}</div>}
        {expired && <div className="status-note">{t('detail.statusExpiredNote')}</div>}
        {gig.isSample && <div className="status-note sample-note">{t('detail.sampleNote')}</div>}

        {gig.isSample ? (
          <p className="muted">{t('gig.whatsappSampleNote')}</p>
        ) : canContact ? (
          <ContactButtons gigId={gig.id} contactMethods={gig.contactMethods} />
        ) : null}

        <div className="detail-actions">
          <button
            type="button"
            className={`btn btn-ghost${saved ? ' saved' : ''}`}
            onClick={() => setSaved(toggleSaved(gig.id))}
          >
            <Icon name="bookmark" size={18} />
            {saved ? t('gig.saved') : t('gig.save')}
          </button>
          {!hidden && !removed && (
            <button type="button" className="btn btn-ghost" onClick={() => void handleShare()}>
              <Icon name={shareFeedback === 'link' ? 'check' : 'share'} size={18} />
              {shareFeedback === 'link' ? t('gig.shareCopied') : t('gig.share')}
            </button>
          )}
          {canContact && (
            <button type="button" className="btn btn-ghost" onClick={() => setReporting(true)}>
              <Icon name="flag" size={18} />
              {t('gig.report')}
            </button>
          )}
        </div>
        {shareFeedback && (
          <p className="sr-only" role="status" aria-live="polite">
            {shareFeedback === 'caption' ? t('share.captionCopied') : t('gig.shareCopied')}
          </p>
        )}
      </div>

      {reporting && <ReportSheet gigId={gig.id} onClose={() => setReporting(false)} />}
    </div>
  );
}
