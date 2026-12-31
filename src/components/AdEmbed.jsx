import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../../shared/siteConfig.js';

const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
const VIDEO_EXT_RE = /\.(mp4|webm|ogg|mov)$/i;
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

export function AdEmbed({
  link,
  title = '',
  paragraph = '',
  format = 'smartlink',
  eager = false,
  compact = false,
  isDemo = false,
  openInNewTab = true,
  onLinkClick
}) {
  const url = link?.url || '';
  const containerRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(Boolean(eager));
  const [mediaFailed, setMediaFailed] = useState(false);
  const [frameLoaded, setFrameLoaded] = useState(false);

  useEffect(() => {
    setMediaFailed(false);
    setFrameLoaded(false);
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
  if (!url || !parsed) return null;

  const domain = parsed.hostname.replace(/^www\./i, '');
  const pathname = parsed.pathname || '';
  const isImage = IMAGE_EXT_RE.test(pathname);
  const isVideo = VIDEO_EXT_RE.test(pathname);
  const internal = isDemo || isSameOriginUrl(parsed);
  const sizeClass = compact ? 'ad-embed-compact' : `ad-embed-${format || 'smartlink'}`;

  const renderFallbackCard = () => (
    <div className={`ad-embed-wrap ad-embed-internal ${sizeClass}`}>
      <a
        href={parsed.toString()}
        target={openInNewTab ? '_blank' : undefined}
        rel={openInNewTab ? 'sponsored noopener noreferrer' : 'sponsored'}
        className="ad-embed-internal-body"
        onClick={onLinkClick}
      >
        {title ? <div className="ad-embed-internal-title">{title}</div> : null}
        {paragraph ? <p className="ad-embed-internal-copy">{paragraph}</p> : null}
        <span className="ad-embed-internal-meta mono">
          {link?.label || domain} <ExternalLink size={12} aria-hidden="true" />
        </span>
      </a>
    </div>
  );

  // Avoid recursive iframe nesting for internal same-origin URLs or broken media fallback
  if (internal || mediaFailed) {
    return renderFallbackCard();
  }

  if (isImage) {
    return (
      <div ref={containerRef} className={`ad-embed-wrap ad-embed-media ${sizeClass}`}>
        <a
          href={parsed.toString()}
          target={openInNewTab ? '_blank' : undefined}
          rel={openInNewTab ? 'sponsored noopener noreferrer' : 'sponsored'}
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
          <div className="ad-embed-placeholder mono">Loading video content…</div>
        )}
      </div>
    );
  }

  // External ad / smartlink / banner / landing URL: render live content in a sandboxed iframe
  return (
    <div ref={containerRef} className={`ad-embed-wrap ${sizeClass}`}>
      {shouldLoad ? (
        <>
          {!frameLoaded ? (
            <div className="ad-embed-placeholder ad-embed-skeleton mono" aria-hidden="true">
              Loading live ad content ({domain})…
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
        <div className="ad-embed-placeholder mono">Loading live ad content ({domain})…</div>
      )}
    </div>
  );
}

export function formatDisplayDomain(url) {
  return getDomain(url);
}
