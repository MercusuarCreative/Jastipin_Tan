(function (global) {
  'use strict';

  const DEFAULT_WATERMARK_SRC = '/logo-jastipin-tan.png';
  const signedUrlCache = new Map();

  function getStoreLogoUrl() {
    return (global.storeProfile && global.storeProfile.logo_url) || '/logo-jastipin-tan.png?v=20261220';
  }

  function parseStorageRef(url) {
    if (!url || typeof url !== 'string') return null;
    const raw = url.trim();
    if (!raw || raw.startsWith('blob:') || raw.startsWith('data:') || raw.startsWith('/')) return null;
    const m = raw.match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/?#]+)\/([^?#]+)/i);
    if (m) return { bucket: decodeURIComponent(m[1]), path: decodeURIComponent(m[2]) };
    if (!raw.startsWith('http')) {
      const parts = raw.replace(/^\/+/, '').split('/').filter(Boolean);
      if (parts.length >= 2) return { bucket: parts[0], path: parts.slice(1).join('/') };
    }
    return null;
  }

  function bustPhotoUrl(url, seed) {
    const clean = String(url || '').trim();
    if (!clean || clean.startsWith('blob:') || clean.startsWith('data:') || clean.startsWith('/')) return clean;
    if (clean.includes('token=')) return clean;
    const sep = clean.includes('?') ? '&' : '?';
    return `${clean}${sep}v=${encodeURIComponent(String(seed || '1'))}`;
  }

  async function resolvePhotoUrl(url, seed) {
    const clean = String(url || '').trim();
    if (!clean || clean.startsWith('blob:') || clean.startsWith('data:') || clean.startsWith('/')) return clean;
    const ref = parseStorageRef(clean);
    const sb = global.sb;
    if (!ref || !sb || !sb.storage) return bustPhotoUrl(clean, seed);

    const cacheKey = `${ref.bucket}/${ref.path}`;
    const now = Date.now();
    const cached = signedUrlCache.get(cacheKey);
    if (cached && cached.expiresAt > now) return bustPhotoUrl(cached.url, seed);

    const fallbackBuckets = Array.isArray(global.BUCKET_CANDIDATES)
      ? global.BUCKET_CANDIDATES
      : ['PRODUK', 'produk', 'event', 'EVENT', 'katalog', 'KATALOG'];
    const bucketOrder = [ref.bucket, 'PRODUK', 'produk'].concat(fallbackBuckets).filter((v, i, a) => v && a.indexOf(v) === i);

    for (const b of bucketOrder) {
      try {
        const { data, error } = await sb.storage.from(b).createSignedUrl(ref.path, 3600);
        if (!error && data && data.signedUrl) {
          signedUrlCache.set(cacheKey, { url: data.signedUrl, expiresAt: now + 50 * 60 * 1000 });
          return bustPhotoUrl(data.signedUrl, seed);
        }
      } catch (_) {}
    }

    if (clean.startsWith('http')) return bustPhotoUrl(clean, seed);
    const baseUrl = (sb && sb.supabaseUrl) || 'https://lsvxjmndfvnnwnkwbvxh.supabase.co';
    return bustPhotoUrl(`${baseUrl}/storage/v1/object/public/${encodeURIComponent(ref.bucket)}/${ref.path.split('/').map(encodeURIComponent).join('/')}`, seed);
  }

  function extractRawGallery(m, r) {
    let list = [];
    const fg = m && m.foto_gallery;
    if (Array.isArray(fg)) list = fg;
    else if (typeof fg === 'string' && fg.trim()) {
      const s = fg.trim();
      if (s.startsWith('[')) { try { const parsed = JSON.parse(s); if (Array.isArray(parsed)) list = parsed; } catch (_) {} }
      else list = [s];
    }
    const normalized = list.map((g) => typeof g === 'string' ? g : (g && (g.url || g.publicUrl || g.src) ? (g.url || g.publicUrl || g.src) : '')).filter(Boolean);
    if (normalized.length) return normalized;
    const fallback = (m && (m.foto_utama || m.foto_url || m.foto || m.gambar)) || (r && r.foto_snapshot) || '';
    return fallback ? [fallback] : [];
  }

  async function hydrateGallery(rawList, seed) {
    const list = Array.isArray(rawList) ? rawList.filter(Boolean) : [];
    if (!list.length) return [];
    const resolved = await Promise.all(list.map((u) => resolvePhotoUrl(u, seed || '')));
    return resolved.filter(Boolean);
  }

  function detectAspectRatio(width, height) {
    const w = Number(width || 0);
    const h = Number(height || 0);
    if (!w || !h) return '1/1';
    const r = w / h;
    if (r >= 1.35) return '16/9';
    if (r <= 0.72) return '9/16';
    return '1/1';
  }

  function applyMediaFrameRatio(el, width, height) {
    if (!el) return '1/1';
    const ratio = detectAspectRatio(width, height);
    el.dataset.ratio = ratio;
    el.style.aspectRatio = ratio.replace('/', ' / ');
    return ratio;
  }

  function renderWatermarkBadgeHtml(logoUrl, variant) {
    const esc = (v) => String(v ?? '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
    const cls = variant === 'detail' ? 'detail-watermark' : 'prod-watermark';
    const src = esc(logoUrl || getStoreLogoUrl());
    const fb = `if(this.dataset.wmfb){this.style.display='none';return;}this.dataset.wmfb='1';this.src='${DEFAULT_WATERMARK_SRC}';`;
    return `<div class="${cls}" aria-hidden="${variant === 'detail' ? 'false' : 'true'}"><img src="${src}" alt="${variant === 'detail' ? 'Watermark' : ''}" onerror="${fb}"></div>`;
  }

  function watermarkImgAttrs(logoUrl, cls, isDetail) {
    const esc = (v) => String(v ?? '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
    const fb = `if(this.dataset.wmfb){this.style.display='none';return;}this.dataset.wmfb='1';this.src='${DEFAULT_WATERMARK_SRC}';`;
    return `<img class="${cls || ''}" src="${esc(logoUrl || getStoreLogoUrl())}" alt="${isDetail ? 'Watermark' : ''}" ${isDetail ? '' : 'aria-hidden="true"'} onerror="${fb}">`;
  }

  global.JastipinMedia = {
    DEFAULT_WATERMARK_SRC,
    getStoreLogoUrl,
    parseStorageRef,
    bustPhotoUrl,
    resolvePhotoUrl,
    extractRawGallery,
    hydrateGallery,
    detectAspectRatio,
    applyMediaFrameRatio,
    renderWatermarkBadgeHtml,
    watermarkImgAttrs
  };
})(window);
