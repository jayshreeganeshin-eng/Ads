import React, { memo, useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { DEFAULT_SETTINGS, SITE_CONFIG } from '../../shared/siteConfig.js';

const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
const VIDEO_EXT_RE = /\.(mp4|webm|ogg|mov)$/i;
const IFRAME_TIMEOUT_MS = 6500;
const CANONICAL_HOST = (() => {
  try {
    return new URL(SITE_CONFIG.canonicalOrigin).hostname.replace(/^www\./i, '');
  } catch {
    return 'adsweb.cloud.run';
  }
})();

function parseSafeUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl, window.location.origin);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed;
  } catch {
    return null;
  }
}

function getDomain(url) {
  const parsed = parseSafeUrl(url);
  return parsed ? parsed.hostname.replace(/^www\./i, '') : url;
}

function isSameOriginUrl(parsed) {
  if (!parsed) return true;
  const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
  return (
    parsed.origin === window.location.origin ||
    host === CANONICAL_HOST ||
    /^ads-platform-[a-z0-9-]+\.run\.app$/i.test(host)
  );
}

export const AdEmbed = memo(function AdEmbed({
  link,
  title = '',
  paragraph = '',
  format = 'smartlink',
  eager = false,
  compact = false,
  isDemo = false,
  settings = DEFAULT_SETTINGS,
  onLinkClick
}) {
  const url = link?.url || '';
  const containerRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(Boolean(eager));
  const [mediaFailed, setMediaFailed] = useState(false);
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [frameTimedOut, setFrameTimedOut] = useState(false);

  useEffect(() => {
    setMediaFailed(false);
    setFrameLoaded(false);
    setFrameTimedOut(false);
  }, [url]);

  useEffect(() => {
    if (shouldLoad) return undefined;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return undefined;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          obs.disconnect();
        }
      },
      { rootMargin: '250px' }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [shouldLoad]);

  const parsed = parseSafeUrl(url);
  const isImage = Boolean(parsed && IMAGE_EXT_RE.test(parsed.pathname || ''));
  const isVideo = Boolean(parsed && VIDEO_EXT_RE.test(parsed.pathname || ''));
  const internal = Boolean(isDemo || !parsed || isSameOriginUrl(parsed));

  useEffect(() => {
    if (!shouldLoad || internal || mediaFailed || isImage || isVideo || frameLoaded) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setFrameTimedOut(true);
    }, IFRAME_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [shouldLoad, internal, mediaFailed, isImage, isVideo, frameLoaded, url]);

  if (!url || !parsed) return null;

  const domain = parsed.hostname.replace(/^www\./i, '');
  const sizeClass = compact ? 'ad-embed-compact' : `ad-embed-${format || 'smartlink'}`;
  const wholeCard = settings?.wholeCardClickable !== false;
  const fullWidthAction = settings?.showCtaFullWidth !== false;
  const actionLabel = (link?.label || '').trim() || settings?.ctaDefaultLabel || domain;
  const hintText = typeof settings?.clickHintText === 'string' ? settings.clickHintText.trim() : '';

  const renderFallbackCard = () => {
    const inner = (
      <>
        {title ? <div className="ad-embed-internal-title">{title}</div> : null}
        {paragraph ? <p className="ad-embed-internal-copy">{paragraph}</p> : null}
        {hintText ? <div className="ad-embed-internal-hint">{hintText}</div> : null}
        <span className={`ad-embed-internal-meta mono ${fullWidthAction ? 'is-full-width' : ''}`}>
          <span>{actionLabel}</span>
          <ExternalLink size={12} aria-hidden="true" />
        </span>
      </>
    );

    if (wholeCard) {
      return (
        <div className={`ad-embed-wrap ad-embed-internal ${sizeClass}`}>
          <a
            href={parsed.toString()}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="ad-embed-internal-body"
            onClick={onLinkClick}
          >
            {inner}
          </a>
        </div>
      );
    }

    return (
      <div className={`ad-embed-wrap ad-embed-internal ad-embed-internal-static ${sizeClass}`}>
        <div className="ad-embed-internal-body">
          {title ? <div className="ad-embed-internal-title">{title}</div> : null}
          {paragraph ? <p className="ad-embed-internal-copy">{paragraph}</p> : null}
          {hintText ? <div className="ad-embed-internal-hint">{hintText}</div> : null}
          <a
            href={parsed.toString()}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className={`ad-embed-internal-meta ad-embed-internal-btn mono ${fullWidthAction ? 'is-full-width' : ''}`}
            onClick={onLinkClick}
          >
            <span>{actionLabel}</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
      </div>
    );
  };

  // Avoid recursive iframe nesting for internal same-origin URLs or broken media fallback
  if (internal || mediaFailed || frameTimedOut) {
    return renderFallbackCard();
  }

  if (isImage) {
    return (
      <div ref={containerRef} className={`ad-embed-wrap ad-embed-media ${sizeClass}`}>
        <a
          href={parsed.toString()}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="ad-embed-img-link"
          onClick={onLinkClick}
        >
          <img
            src={parsed.toString()}
            alt={link?.label || title || domain}
            loading={eager ? 'eager' : 'lazy'}
            className="ad-embed-img"
            onError={() => setMediaFailed(true)}
          />
        </a>
      </div>
    );
  }

  if (isVideo) {
    return (
      <div ref={containerRef} className={`ad-embed-wrap ad-embed-media ${sizeClass}`}>
        {shouldLoad ? (
          <video
            src={parsed.toString()}
            muted
            playsInline
            controls
            preload="metadata"
            className="ad-embed-video-el"
            onError={() => setMediaFailed(true)}
          />
        ) : (
          <div className="ad-embed-placeholder ad-embed-skeleton" aria-label="Loading">
            <img src="/logo-mark.svg" alt="" width="44" height="44" className="ad-embed-loader-logo" />
          </div>
        )}
      </div>
    );
  }

  // External ad / smartlink / banner / landing URL: render live content in a clean frameless sandboxed iframe
  return (
    <div ref={containerRef} className={`ad-embed-wrap ${sizeClass}`}>
      {shouldLoad ? (
        <>
          {!frameLoaded ? (
            <div className="ad-embed-placeholder ad-embed-skeleton" aria-hidden="true">
              <img src="/logo-mark.svg" alt="" width="44" height="44" className="ad-embed-loader-logo" />
            </div>
          ) : null}
          <iframe
            key={parsed.toString()}
            src={parsed.toString()}
            title={link?.label || title || domain}
            loading={eager ? 'eager' : 'lazy'}
            sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-same-origin"
            referrerPolicy="no-referrer-when-downgrade"
            className={`ad-embed-iframe ${frameLoaded ? 'is-loaded' : ''}`}
            onLoad={() => setFrameLoaded(true)}
          />
        </>
      ) : (
        <div className="ad-embed-placeholder ad-embed-skeleton" aria-hidden="true">
          <img src="/logo-mark.svg" alt="" width="44" height="44" className="ad-embed-loader-logo" />
        </div>
      )}
    </div>
  );
});

export function formatDisplayDomain(url) {
  return getDomain(url);
}
