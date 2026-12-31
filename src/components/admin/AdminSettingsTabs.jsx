import React from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { FORMAT_META } from '../../utils/adFormats';

export function AdminLayoutTab({
  settings,
  categories,
  busy,
  settingsDirty,
  updateSetting,
  onSaveSettings,
  onResetDefaults
}) {
  const categoryOptions = categories.includes(settings.defaultCategory)
    ? categories
    : [...categories, settings.defaultCategory].filter(Boolean);

  return (
    <form onSubmit={onSaveSettings}>
      <div className="admin-section-card">
        <h3>How Many Ads Show (Counts &amp; Density)</h3>
        <p className="admin-section-desc">
          Control how many ad slots load initially, per scroll, per paragraph, and the maximum active cap.
        </p>
        <div className="field-grid">
          <div className="field">
            <label htmlFor="s-initial">Initial Stream Slots on Home (3–60)</label>
            <input id="s-initial" type="number" min="3" max="60" className="input" value={settings.initialSlots} onChange={(e) => updateSetting('initialSlots', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-step">Load-More Slots Per Scroll / Click (3–30)</label>
            <input id="s-step" type="number" min="3" max="30" className="input" value={settings.loadMoreStep} onChange={(e) => updateSetting('loadMoreStep', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-freq">Paragraph Ad Frequency (1 = every paragraph, 2 = every 2nd)</label>
            <input id="s-freq" type="number" min="1" max="5" className="input" value={settings.paragraphFrequency} onChange={(e) => updateSetting('paragraphFrequency', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-max">Max Active Ads in Rotation (1–300)</label>
            <input id="s-max" type="number" min="1" max="300" className="input" value={settings.maxAdsPerPage} onChange={(e) => updateSetting('maxAdsPerPage', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-density">Card Density / Height</label>
            <select id="s-density" className="select" value={settings.cardDensity} onChange={(e) => updateSetting('cardDensity', e.target.value)}>
              <option value="comfortable">Comfortable (Full Copy)</option>
              <option value="compact">Compact (Fits More Ads On Screen)</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="s-view">Default Home View</label>
            <select id="s-view" className="select" value={settings.defaultViewMode} onChange={(e) => updateSetting('defaultViewMode', e.target.value)}>
              <option value="cards">Stack Cards</option>
              <option value="table">All Links Table</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="s-cat">Default Category Filter</label>
            <select id="s-cat" className="select" value={settings.defaultCategory} onChange={(e) => updateSetting('defaultCategory', e.target.value)}>
              {categoryOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="s-fmt">Default Format Filter</label>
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
          Ads always render FIRST at the top, and the Hero + Live Stack Metrics section is permanently locked at the bottom.
        </p>
        <div className="toggle-grid">
          <label className="toggle-row toggle-locked">
            <input type="checkbox" checked={false} disabled readOnly />
            <div><strong>Hero Locked at Bottom</strong><span>Permanent: Ads show first; Hero &amp; stats stay down side.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showStreamSection)} onChange={(e) => updateSetting('showStreamSection', e.target.checked)} />
            <div><strong>Show Live Ad Stream</strong><span>Main infinite-scroll cyclic ads section on `/`.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showParagraphAds)} onChange={(e) => updateSetting('showParagraphAds', e.target.checked)} />
            <div><strong>Show Paragraph Ads</strong><span>Master switch for inline ads between paragraphs.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showResearchAds)} onChange={(e) => updateSetting('showResearchAds', e.target.checked)} />
            <div><strong>Ads on Research Page</strong><span>Show cyclic ad slots inside `/researches`.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showAboutAds)} onChange={(e) => updateSetting('showAboutAds', e.target.checked)} />
            <div><strong>Ads on About Page</strong><span>Show cyclic ad slots inside `/about`.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showEmptyPlaceholders)} onChange={(e) => updateSetting('showEmptyPlaceholders', e.target.checked)} />
            <div><strong>Show Empty Slot Boxes</strong><span>Display dashed placeholders when 0 ads match.</span></div>
          </label>
          <label className="toggle-row toggle-locked">
            <input type="checkbox" checked={false} disabled readOnly />
            <div><strong>Stream Header &amp; Filters Removed</strong><span>Permanent: live ads start immediately at top with no bars.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showAutoLoadScroll)} onChange={(e) => updateSetting('showAutoLoadScroll', e.target.checked)} />
            <div><strong>Auto-Load on Scroll</strong><span>Automatically add more slots when scrolling down.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showStatsStrip)} onChange={(e) => updateSetting('showStatsStrip', e.target.checked)} />
            <div><strong>Show Live Metrics Box</strong><span>Display the 4-box stats card inside the Hero section.</span></div>
          </label>
          <label className="toggle-row toggle-locked">
            <input type="checkbox" checked={false} disabled readOnly />
            <div><strong>Card Badges &amp; Footer Removed</strong><span>Permanent: ad cards show clean content only.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showPreviewButton)} onChange={(e) => updateSetting('showPreviewButton', e.target.checked)} />
            <div><strong>Show Try Preview Button</strong><span>Let visitors test sample stack when 0 live ads exist.</span></div>
          </label>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          <Save size={14} /> Save All Layout Settings
        </button>
        <button type="button" className="btn" disabled={busy} onClick={onResetDefaults}>
          <RotateCcw size={14} /> Reset Form to Defaults
        </button>
        {settingsDirty ? <span className="slot-tag">Unsaved changes</span> : null}
      </div>
    </form>
  );
}

export function AdminBehaviorTab({
  settings,
  busy,
  settingsDirty,
  updateSetting,
  onSaveSettings,
  onResetDefaults
}) {
  return (
    <form onSubmit={onSaveSettings}>
      <div className="admin-section-card">
        <h3>Automatic Rotation Controls</h3>
        <p className="admin-section-desc">Control how ads rotate automatically across all public pages.</p>
        <div className="field-grid">
          <div className="field">
            <label htmlFor="b-name">Site Brand Name</label>
            <input id="b-name" className="input" maxLength={60} value={settings.siteName} onChange={(e) => updateSetting('siteName', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="b-mode">Rotation Mode</label>
            <select id="b-mode" className="select" value={settings.rotationMode} onChange={(e) => updateSetting('rotationMode', e.target.value)}>
              <option value="auto-cycle">Auto-Cycle Timer (Automatic Rotation)</option>
              <option value="sequential">Sequential Manual (1 → 2 → 3 → 1)</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="b-sec">Auto-Cycle Interval Seconds (3–300)</label>
            <input id="b-sec" type="number" min="3" max="300" className="input" value={settings.autoCycleSeconds} onChange={(e) => updateSetting('autoCycleSeconds', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="b-ptr">Starting Global Pointer</label>
            <input id="b-ptr" type="number" min="0" className="input" value={settings.globalPointer} onChange={(e) => updateSetting('globalPointer', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="admin-section-card">
        <h3>Link &amp; Click Behavior Controls</h3>
        <p className="admin-section-desc">
          Control how outbound ad links open for real users. Note: inline live embed cards render clean frameless content without CTA bars or footers; automated fake clicks are never used.
        </p>
        <div className="toggle-grid" style={{ marginBottom: '14px' }}>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.openInNewTab)} onChange={(e) => updateSetting('openInNewTab', e.target.checked)} />
            <div><strong>Open Links in New Tab</strong><span>Keeps visitors on your site when opening an ad link.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.autoAdvanceOnClick)} onChange={(e) => updateSetting('autoAdvanceOnClick', e.target.checked)} />
            <div><strong>Auto-Advance After Click</strong><span>Rotates that slot to its next link after a user click (where supported).</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.wholeCardClickable)} onChange={(e) => updateSetting('wholeCardClickable', e.target.checked)} />
            <div><strong>Full-Card Target Link</strong><span>Applies to internal/fallback cards that render as single anchor targets.</span></div>
          </label>
          <label className="toggle-row">
            <input type="checkbox" checked={Boolean(settings.showCtaFullWidth)} onChange={(e) => updateSetting('showCtaFullWidth', e.target.checked)} />
            <div><strong>Wide Link Fallback</strong><span>Stored for future non-iframe card layouts.</span></div>
          </label>
        </div>
        <div className="field-grid">
          <div className="field">
            <label htmlFor="b-cta">Default Fallback Link Label</label>
            <input id="b-cta" className="input" maxLength={40} value={settings.ctaDefaultLabel} onChange={(e) => updateSetting('ctaDefaultLabel', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="b-hint">Card Hint Text (stored config)</label>
            <input id="b-hint" className="input" maxLength={80} value={settings.clickHintText} onChange={(e) => updateSetting('clickHintText', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="admin-section-card">
        <h3>Page Headings &amp; Announcement Banner</h3>
        <p className="admin-section-desc">
          Edit the optional top notice banner and copy inside the bottom Hero section.
        </p>
        <div className="field-grid">
          <div className="field">
            <label htmlFor="c-stream-title">Stream Section Title (metadata)</label>
            <input id="c-stream-title" className="input" maxLength={80} value={settings.streamTitle} onChange={(e) => updateSetting('streamTitle', e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="c-eyebrow">Hero Eyebrow Label</label>
            <input id="c-eyebrow" className="input" maxLength={80} value={settings.heroEyebrow} onChange={(e) => updateSetting('heroEyebrow', e.target.value)} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="c-hero-title">Hero Heading</label>
            <input id="c-hero-title" className="input" maxLength={120} value={settings.heroTitle} onChange={(e) => updateSetting('heroTitle', e.target.value)} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="c-hero-sub">Hero Subtitle</label>
            <textarea id="c-hero-sub" className="textarea" maxLength={400} value={settings.heroSubtitle} onChange={(e) => updateSetting('heroSubtitle', e.target.value)} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="c-notice">Optional Top Notice Banner (blank = hidden)</label>
            <input id="c-notice" className="input" maxLength={240} value={settings.activeNotice} onChange={(e) => updateSetting('activeNotice', e.target.value)} placeholder="e.g. Updated December 2026 rotating offers live now." />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          <Save size={14} /> Save All Behavior &amp; Copy Settings
        </button>
        <button type="button" className="btn" disabled={busy} onClick={onResetDefaults}>
          <RotateCcw size={14} /> Reset Form to Defaults
        </button>
        {settingsDirty ? <span className="slot-tag">Unsaved changes</span> : null}
      </div>
    </form>
  );
}
