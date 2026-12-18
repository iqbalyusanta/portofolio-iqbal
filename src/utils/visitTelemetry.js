/**
 * Privacy-respecting Traffic Source & Instagram Bio Link Attribution.
 *
 * NOTE: Standard web browsers & Instagram's in-app browser never expose a visitor's
 * personal Instagram username or account identity to third-party links.
 * This utility provides clean, transparent source attribution (UTM/referrer/in-app detection)
 * and aggregate local visit logs, with an optional webhook hook (VITE_ANALYTICS_WEBHOOK).
 */

const STORAGE_KEY = 'nmiy_visit_telemetry_v1';

export function detectVisitSource() {
  if (typeof window === 'undefined') {
    return { source: 'Direct', refTag: null, isInstagramBrowser: false };
  }

  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source')?.trim() || '';
  const refTag = params.get('ref')?.trim() || params.get('from')?.trim() || null;
  const referrer = document.referrer || '';
  const ua = navigator.userAgent || '';

  const isInstagramBrowser = /instagram/i.test(ua);
  const fromInstagramReferrer = /instagram\.com/i.test(referrer);
  const isInstagram =
    isInstagramBrowser || fromInstagramReferrer || utmSource.toLowerCase() === 'instagram' || utmSource.toLowerCase() === 'ig';

  let source = 'Direct / Bookmark';
  if (isInstagram) {
    source = isInstagramBrowser ? 'Instagram Bio (In-App Browser)' : 'Instagram Link';
  } else if (utmSource) {
    source = `UTM: ${utmSource}`;
  } else if (referrer) {
    try {
      source = new URL(referrer).hostname;
    } catch {
      source = referrer;
    }
  }

  return {
    source,
    refTag,
    isInstagramBrowser,
    medium: params.get('utm_medium')?.trim() || 'unknown',
    campaign: params.get('utm_campaign')?.trim() || null,
  };

}

export function recordVisit() {
  if (typeof window === 'undefined') return null;
  const info = detectVisitSource();
  const entry = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...info,
    openedProjects: [],
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const updated = [entry, ...list].slice(0, 50);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    sessionStorage.setItem('nmiy_current_visit_id', entry.id);
  } catch {
    // Ignore storage quota errors
  }

  // Optional owner-configured analytics webhook (e.g., Google Apps Script / Supabase Edge)
  const webhook = import.meta.env.VITE_ANALYTICS_WEBHOOK;
  if (webhook) {
    try {
      navigator.sendBeacon?.(webhook, JSON.stringify(entry));
    } catch {
      // Non-blocking
    }
  }

  return entry;
}

export function recordProjectInteraction(projectTitle) {
  try {
    const currentId = sessionStorage.getItem('nmiy_current_visit_id');
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!currentId || !raw) return;
    const list = JSON.parse(raw);
    const target = list.find((item) => item.id === currentId);
    if (target && !target.openedProjects.includes(projectTitle)) {
      target.openedProjects.push(projectTitle);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
  } catch {
    // Ignore storage errors
  }
}

export function getVisitStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function buildBioShareLinks(baseOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://portfolio-nmiy.vercel.app') {
  return {
    instagramBio: `${baseOrigin}/?utm_source=instagram&utm_medium=bio`,
    customExample: `${baseOrigin}/?utm_source=instagram&ref=story-promo`,
  };
}
