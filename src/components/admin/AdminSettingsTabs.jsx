import React from 'react';
import { Lock, RotateCcw, Save, Sparkles } from 'lucide-react';
import { FORMAT_META } from '../../../shared/adFormats.js';
import { SETTINGS_BOUNDS, SETTINGS_PRESETS } from '../../../shared/siteConfig.js';

function ModifiedPill({ show }) {
  if (!show) return null;
  return <span className="modified-pill">Modified</span>;
}

export function AdminLayoutTab({
  settings,
  modifiedKeys,
  categories,
  busy,
  settingsDirty,
  updateSetting,
  applyPreset,
  onSaveSettings,
  onDiscardSettings,
  onResetDefaults
}) {
  const categoryOptions = categories.includes(settings.defaultCategory)
    ? categories
    : [...categories, settings.defaultCategory].filter(Boolean);
  const isMod = (key) => modifiedKeys.has(key);

  return (
    <form onSubmit={onSaveSettings}>
      <div className="admin-section-card">
        <div className="toolbar" style={{ marginBottom: '10px' }}>
          <div>
            <h3 style={{ margin: 0 }}>Quick Layout Presets</h3>
            <p className="admin-section-desc" style={{ margin: '2px 0 0' }}>
              Load a curated density &amp; rotation profile into the form, then review and save.
            </p>
          </div>
          <Sparkles size={16} style={{ color: 'var(--ochre)' }} aria-hidden="true" />
        </div>
        <div className="preset-grid">
          {SETTINGS_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="preset-card"
              disabled={busy}
              onClick={() => applyPreset(preset.values)}
            >
              <strong>{preset.label}</strong>
              <span>{preset.description}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="admin-section-card">
        <h3>How Many Ads Show (Counts &amp; Density)</h3>
        <p className="admin-section-desc">
          Control how many ad slots load initially, per scroll, per paragraph, and the maximum active cap.
        </p>
        <div className="field-grid">
          <div className="field">
            <div className="label-row">
              <label htmlFor="s-initial">Initial Stream Slots ({SETTINGS_BOUNDS.initialSlots.min}–{SETTINGS_BOUNDS.initialSlots.max})</label>
              <ModifiedPill show={isMod('initialSlots')} />
            </div>
            <input
              id="s-initial"
              type="number"
              min={SETTINGS_BOUNDS.initialSlots.min}
              max={SETTINGS_BOUNDS.initialSlots.max}
              className="input"
              value={settings.initialSlots}
              onChange={(e) => updateSetting('initialSlots', e.target.value)}
            />
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="s-step">Load-More Slots Per Scroll ({SETTINGS_BOUNDS.loadMoreStep.min}–{SETTINGS_BOUNDS.loadMoreStep.max})</label>
              <ModifiedPill show={isMod('loadMoreStep')} />
            </div>
            <input
              id="s-step"
              type="number"
              min={SETTINGS_BOUNDS.loadMoreStep.min}
              max={SETTINGS_BOUNDS.loadMoreStep.max}
              className="input"
              value={settings.loadMoreStep}
              onChange={(e) => updateSetting('loadMoreStep', e.target.value)}
            />
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="s-freq">Paragraph Ad Frequency (1 = every paragraph)</label>
              <ModifiedPill show={isMod('paragraphFrequency')} />
            </div>
            <input
              id="s-freq"
              type="number"
              min={SETTINGS_BOUNDS.paragraphFrequency.min}
              max={SETTINGS_BOUNDS.paragraphFrequency.max}
              className="input"
              value={settings.paragraphFrequency}
              onChange={(e) => updateSetting('paragraphFrequency', e.target.value)}
            />
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="s-max">Max Active Ads in Rotation ({SETTINGS_BOUNDS.maxAdsPerPage.min}–{SETTINGS_BOUNDS.maxAdsPerPage.max})</label>
              <ModifiedPill show={isMod('maxAdsPerPage')} />
            </div>
            <input
              id="s-max"
              type="number"
              min={SETTINGS_BOUNDS.maxAdsPerPage.min}
              max={SETTINGS_BOUNDS.maxAdsPerPage.max}
              className="input"
              value={settings.maxAdsPerPage}
              onChange={(e) => updateSetting('maxAdsPerPage', e.target.value)}
            />
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="s-density">Card Density / Height</label>
              <ModifiedPill show={isMod('cardDensity')} />
            </div>
            <select id="s-density" className="select" value={settings.cardDensity} onChange={(e) => updateSetting('cardDensity', e.target.value)}>
              <option value="comfortable">Comfortable (Full Copy)</option>
              <option value="compact">Compact (Fits More Ads On Screen)</option>
            </select>
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="s-view">Default Home View</label>
              <ModifiedPill show={isMod('defaultViewMode')} />
            </div>
            <select id="s-view" className="select" value={settings.defaultViewMode} onChange={(e) => updateSetting('defaultViewMode', e.target.value)}>
              <option value="cards">Stack Cards</option>
              <option value="table">All Links Table</option>
            </select>
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="s-cat">Default Category Filter</label>
              <ModifiedPill show={isMod('defaultCategory')} />
            </div>
            <select id="s-cat" className="select" value={settings.defaultCategory} onChange={(e) => updateSetting('defaultCategory', e.target.value)}>
              {categoryOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="s-fmt">Default Format Filter</label>
              <ModifiedPill show={isMod('defaultFormat')} />
            </div>
            <select id="s-fmt" className="select" value={settings.defaultFormat} onChange={(e) => updateSetting('defaultFormat', e.target.value)}>
              <option value="all">All Formats</option>
              {Object.entries(FORMAT_META).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="admin-section-card">
        <h3>What Shows &amp; Where (Visibility &amp; Order)</h3>
        <p className="admin-section-desc">
          Toggle public sections on or off. Permanently locked invariants cannot be disabled.
        </p>
        <div className="toggle-grid">
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showStreamSection)} onChange={(e) => updateSetting('showStreamSection', e.target.checked)} />
            <div><strong>Show Live Ad Stream <ModifiedPill show={isMod('showStreamSection')} /></strong><span>Main infinite-scroll cyclic ads section on <code>/</code>.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showParagraphAds)} onChange={(e) => updateSetting('showParagraphAds', e.target.checked)} />
            <div><strong>Show Paragraph Ads <ModifiedPill show={isMod('showParagraphAds')} /></strong><span>Master switch for inline ads between paragraphs.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showResearchAds)} onChange={(e) => updateSetting('showResearchAds', e.target.checked)} />
            <div><strong>Ads on Research Page <ModifiedPill show={isMod('showResearchAds')} /></strong><span>Show cyclic ad slots inside <code>/researches</code>.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showCompaniesAds)} onChange={(e) => updateSetting('showCompaniesAds', e.target.checked)} />
            <div><strong>Ads on Companies Page <ModifiedPill show={isMod('showCompaniesAds')} /></strong><span>Show cyclic ad slots inside <code>/companies</code>.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showBlogAds)} onChange={(e) => updateSetting('showBlogAds', e.target.checked)} />
            <div><strong>Ads on Blog Pages <ModifiedPill show={isMod('showBlogAds')} /></strong><span>Show cyclic ad slots inside <code>/blog</code> and article views.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showAboutAds)} onChange={(e) => updateSetting('showAboutAds', e.target.checked)} />
            <div><strong>Ads on About Page <ModifiedPill show={isMod('showAboutAds')} /></strong><span>Show cyclic ad slots inside <code>/about</code>.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showEmptyPlaceholders)} onChange={(e) => updateSetting('showEmptyPlaceholders', e.target.checked)} />
            <div><strong>Show Empty Slot Boxes <ModifiedPill show={isMod('showEmptyPlaceholders')} /></strong><span>Display dashed placeholders when 0 ads match.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showAutoLoadScroll)} onChange={(e) => updateSetting('showAutoLoadScroll', e.target.checked)} />
            <div><strong>Auto-Load on Scroll <ModifiedPill show={isMod('showAutoLoadScroll')} /></strong><span>Automatically add more slots when scrolling down.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showStatsStrip)} onChange={(e) => updateSetting('showStatsStrip', e.target.checked)} />
            <div><strong>Show Live Metrics Box <ModifiedPill show={isMod('showStatsStrip')} /></strong><span>Display the 4-box stats card inside the bottom Hero.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showPreviewButton)} onChange={(e) => updateSetting('showPreviewButton', e.target.checked)} />
            <div><strong>Show Try Preview Button <ModifiedPill show={isMod('showPreviewButton')} /></strong><span>Let visitors test sample stack when 0 live ads exist.</span></div>
          </label>

          <label className="toggle-row toggle-locked">
            <input type="checkbox" checked={false} disabled readOnly />
            <div><strong><Lock size={11} /> Hero Locked at Bottom</strong><span>Permanent: Ads show first; Hero &amp; stats stay below.</span></div>
          </label>
          <label className="toggle-row toggle-locked">
            <input type="checkbox" checked={false} disabled readOnly />
            <div><strong><Lock size={11} /> Stream Header &amp; Filters Removed</strong><span>Permanent: live ads start immediately at top.</span></div>
          </label>
          <label className="toggle-row toggle-locked">
            <input type="checkbox" checked={false} disabled readOnly />
            <div><strong><Lock size={11} /> Card Badges &amp; Footer Removed</strong><span>Permanent: live ad cards show clean content only.</span></div>
          </label>
          <label className="toggle-row toggle-locked">
            <input type="checkbox" checked={true} disabled readOnly />
            <div><strong><Lock size={11} /> Open Bot/AI Access Enabled</strong><span>Permanent: feeds and pages remain publicly crawlable.</span></div>
          </label>
        </div>
      </div>

      <div className="admin-form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          <Save size={14} /> Save Layout Settings
        </button>
        {settingsDirty ? (
          <button type="button" className="btn" disabled={busy} onClick={onDiscardSettings}>
            Discard Changes
          </button>
        ) : null}
        <button type="button" className="btn btn-ghost" disabled={busy} onClick={onResetDefaults}>
          <RotateCcw size={14} /> Load Factory Defaults
        </button>
      </div>
    </form>
  );
}

export function AdminBehaviorTab({
  settings,
  modifiedKeys,
  busy,
  settingsDirty,
  updateSetting,
  onSaveSettings,
  onDiscardSettings,
  onResetDefaults
}) {
  const isMod = (key) => modifiedKeys.has(key);

  return (
    <form onSubmit={onSaveSettings}>
      <div className="admin-section-card">
        <h3>Automatic Rotation &amp; Brand Controls</h3>
        <p className="admin-section-desc">Control how ads rotate automatically across all public pages.</p>
        <div className="field-grid">
          <div className="field">
            <div className="label-row">
              <label htmlFor="b-name">Site Brand Name</label>
              <ModifiedPill show={isMod('siteName')} />
            </div>
            <input id="b-name" className="input" maxLength={60} value={settings.siteName} onChange={(e) => updateSetting('siteName', e.target.value)} />
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="b-mode">Rotation Mode</label>
              <ModifiedPill show={isMod('rotationMode')} />
            </div>
            <select id="b-mode" className="select" value={settings.rotationMode} onChange={(e) => updateSetting('rotationMode', e.target.value)}>
              <option value="auto-cycle">Auto-Cycle Timer (Automatic Rotation)</option>
              <option value="sequential">Sequential Manual (1 → 2 → 3 → 1)</option>
            </select>
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="b-sec">Auto-Cycle Interval Seconds ({SETTINGS_BOUNDS.autoCycleSeconds.min}–{SETTINGS_BOUNDS.autoCycleSeconds.max})</label>
              <ModifiedPill show={isMod('autoCycleSeconds')} />
            </div>
            <input
              id="b-sec"
              type="number"
              min={SETTINGS_BOUNDS.autoCycleSeconds.min}
              max={SETTINGS_BOUNDS.autoCycleSeconds.max}
              className="input"
              value={settings.autoCycleSeconds}
              onChange={(e) => updateSetting('autoCycleSeconds', e.target.value)}
            />
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="b-ptr">Starting Global Pointer</label>
              <ModifiedPill show={isMod('globalPointer')} />
            </div>
            <input
              id="b-ptr"
              type="number"
              min={SETTINGS_BOUNDS.globalPointer.min}
              className="input"
              value={settings.globalPointer}
              onChange={(e) => updateSetting('globalPointer', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="admin-section-card">
        <h3>Link &amp; Fallback Card Behavior</h3>
        <p className="admin-section-desc">
          Inline external iframe embeds remain clean without extra bars. The fallback settings below apply to internal, image-error, and preview cards.
        </p>
        <div className="toggle-grid" style={{ marginBottom: '14px' }}>
          <label className="toggle-row toggle-locked">
            <input type="checkbox" checked={true} disabled readOnly />
            <div><strong><Lock size={11} /> Open Links in New Tab</strong><span>Permanent: user-clicked ad links always open in a new tab.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.autoAdvanceOnClick)} onChange={(e) => updateSetting('autoAdvanceOnClick', e.target.checked)} />
            <div><strong>Auto-Advance After Click <ModifiedPill show={isMod('autoAdvanceOnClick')} /></strong><span>Rotates that slot to its next link after clicking an anchor/image target.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.wholeCardClickable)} onChange={(e) => updateSetting('wholeCardClickable', e.target.checked)} />
            <div><strong>Whole Fallback Card Clickable <ModifiedPill show={isMod('wholeCardClickable')} /></strong><span>Turns the entire internal/fallback card surface into one link target.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showCtaFullWidth)} onChange={(e) => updateSetting('showCtaFullWidth', e.target.checked)} />
            <div><strong>Full-Width Fallback Action <ModifiedPill show={isMod('showCtaFullWidth')} /></strong><span>Stretches the action label pill across fallback cards when active.</span></div>
          </label>
        </div>
        <div className="field-grid">
          <div className="field">
            <div className="label-row">
              <label htmlFor="b-cta">Default Fallback Link Label</label>
              <ModifiedPill show={isMod('ctaDefaultLabel')} />
            </div>
            <input id="b-cta" className="input" maxLength={40} value={settings.ctaDefaultLabel} onChange={(e) => updateSetting('ctaDefaultLabel', e.target.value)} />
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="b-hint">Fallback Card Hint Text</label>
              <ModifiedPill show={isMod('clickHintText')} />
            </div>
            <input id="b-hint" className="input" maxLength={80} value={settings.clickHintText} onChange={(e) => updateSetting('clickHintText', e.target.value)} placeholder="Optional helper text on fallback cards" />
          </div>
        </div>
      </div>

      <div className="admin-section-card">
        <h3>Page Headings &amp; Global Announcement Banner</h3>
        <p className="admin-section-desc">
          Edit the optional top notice banner shown across public pages and copy inside the bottom Hero section on Home.
        </p>
        <div className="field-grid">
          <div className="field">
            <div className="label-row">
              <label htmlFor="c-stream-title">Stream Title (API / metadata)</label>
              <ModifiedPill show={isMod('streamTitle')} />
            </div>
            <input id="c-stream-title" className="input" maxLength={80} value={settings.streamTitle} onChange={(e) => updateSetting('streamTitle', e.target.value)} />
          </div>
          <div className="field">
            <div className="label-row">
              <label htmlFor="c-eyebrow">Hero Eyebrow Label</label>
              <ModifiedPill show={isMod('heroEyebrow')} />
            </div>
            <input id="c-eyebrow" className="input" maxLength={80} value={settings.heroEyebrow} onChange={(e) => updateSetting('heroEyebrow', e.target.value)} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <div className="label-row">
              <label htmlFor="c-hero-title">Hero Heading</label>
              <ModifiedPill show={isMod('heroTitle')} />
            </div>
            <input id="c-hero-title" className="input" maxLength={120} value={settings.heroTitle} onChange={(e) => updateSetting('heroTitle', e.target.value)} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <div className="label-row">
              <label htmlFor="c-hero-sub">Hero Subtitle</label>
              <span className="slot-hint mono">{(settings.heroSubtitle || '').length}/400</span>
            </div>
            <textarea id="c-hero-sub" className="textarea" maxLength={400} value={settings.heroSubtitle} onChange={(e) => updateSetting('heroSubtitle', e.target.value)} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <div className="label-row">
              <label htmlFor="c-notice">Optional Global Notice Banner (blank = hidden)</label>
              <ModifiedPill show={isMod('activeNotice')} />
            </div>
            <input id="c-notice" className="input" maxLength={240} value={settings.activeNotice} onChange={(e) => updateSetting('activeNotice', e.target.value)} placeholder="e.g. Updated January 2027 rotating offers live now." />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <div className="label-row">
              <label htmlFor="c-blog-domain">Blog Syndication / Blogger Target Domain</label>
              <ModifiedPill show={isMod('blogSyndicationDomain')} />
            </div>
            <input id="c-blog-domain" className="input mono" maxLength={120} value={settings.blogSyndicationDomain || ''} onChange={(e) => updateSetting('blogSyndicationDomain', e.target.value)} placeholder="webadsites.blogspot.com" />
          </div>
        </div>
      </div>

      <div className="admin-form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          <Save size={14} /> Save Behavior &amp; Copy Settings
        </button>
        {settingsDirty ? (
          <button type="button" className="btn" disabled={busy} onClick={onDiscardSettings}>
            Discard Changes
          </button>
        ) : null}
        <button type="button" className="btn btn-ghost" disabled={busy} onClick={onResetDefaults}>
          <RotateCcw size={14} /> Load Factory Defaults
        </button>
      </div>
    </form>
  );
}
