import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';

const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|avif|svg)(\?.*|#.*)?$/i;
const VIDEO_EXT_RE = /\.(mp4|webm|ogg|mov)(\?.*|#.*)?$/i;

function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./i, '');
  } catch {
    return url;
  }
}

function isSameOriginUrl(url) {
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.origin === window.location.origin || parsed.hostname === 'adsweb.cloud.run';
  } catch {
    return false;
  }
}

export function AdEmbed({
  link,
  title = '',
  paragraph = '',
  format = 'smartlink',
  eager = false,
  compact = false,
  isDemo = false,
  openInNewTab = true
}) {
  const url = link?.url || '';
  const containerRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(Boolean(eager));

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

  if (!url) return null;

  const domain = getDomain(url);
  const isImage = IMAGE_EXT_RE.test(url);
  const isVideo = VIDEO_EXT_RE.test(url);
  const internal = isDemo || isSameOriginUrl(url);
  const sizeClass = compact ? 'ad-embed-compact' : `ad-embed-${format || 'smartlink'}`;

  // Avoid recursive iframe nesting for internal same-origin preview URLs
  if (internal) {
    return (
      <div className={`ad-embed-wrap ad-embed-internal ${sizeClass}`}>
        <a
          href={url}
          target={openInNewTab ? '_blank' : undefined}
          rel={openInNewTab ? 'sponsored noopener noreferrer' : 'sponsored'}
          className="ad-embed-internal-body"
        >
          {title ? <div className="ad-embed-internal-title">{title}</div> : null}
          {paragraph ? <p className="ad-embed-internal-copy">{paragraph}</p> : null}
          <span className="ad-embed-internal-meta mono">
            {link?.label || domain} <ExternalLink size={12} aria-hidden="true" />
          </span>
        </a>
      </div>
    );
  }

  if (isImage) {
    return (
      <div ref={containerRef} className={`ad-embed-wrap ad-embed-media ${sizeClass}`}>
        <a
          href={url}
          target={openInNewTab ? '_blank' : undefined}
          rel={openInNewTab ? 'sponsored noopener noreferrer' : 'sponsored'}
          className="ad-embed-img-link"
        >
          <img
            src={url}
            alt={link?.label || title || domain}
            loading={eager ? 'eager' : 'lazy'}
            className="ad-embed-img"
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
            src={url}
            muted
            playsInline
            controls
            preload="metadata"
            className="ad-embed-video-el"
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
        <iframe
          key={url}
          src={url}
          title={link?.label || title || domain}
          loading={eager ? 'eager' : 'lazy'}
          sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-same-origin"
          referrerPolicy="no-referrer-when-downgrade"
          className="ad-embed-iframe"
        />
      ) : (
        <div className="ad-embed-placeholder mono">Loading live ad content ({domain})…</div>
      )}
    </div>
  );
}

export function formatDisplayDomain(url) {
  return getDomain(url);
}
