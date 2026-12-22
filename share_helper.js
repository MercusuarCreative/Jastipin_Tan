// share_helper.js — Auto-layout collage & public-link share helper untuk Jastipin_Tan
// Revisi:
// 1. Refresh signed URL otomatis (via item.refreshSignedUrls atau JastipinMedia.hydrateGallery) sebelum bake.
// 2. Fallback proxy / direct image draw aman agar foto tidak hilang saat fetch CORS bermasalah.
// 3. Jika semua foto produk gagal di-load, JANGAN bake logo di atas kanvas kosong -> fallback teks+link.

(function (global) {
  'use strict';

  const DEFAULT_LOGO_URL = '/logo-jastipin-tan.png?v=20261220';
  const BAKE_CONCURRENCY = 3;
  const bakedCache = new Map();

  const CHANNEL_PRESETS = {
    wa_feed:  { label: 'WA Feed',  width: 1200, height: 1200, maxPhotos: 8, quality: 0.86 },
    wa_story: { label: 'WA Story', width: 1080, height: 1920, maxPhotos: 6, quality: 0.86 },
    ig_feed:  { label: 'IG Feed',  width: 1080, height: 1350, maxPhotos: 8, quality: 0.86 },
    ig_story: { label: 'IG Story', width: 1080, height: 1920, maxPhotos: 6, quality: 0.86 },
  };

  function defaultFmtRp(n) {
    return Number(n || 0) ? 'Rp ' + Number(n).toLocaleString('id-ID') : 'Hubungi Admin';
  }

  function extractVariants(item) {
    const raw = item?.variants ?? item?.varian ?? item?.harga_varian ?? null;
    if (!Array.isArray(raw)) return [];
    return raw
      .map((v) => {
        if (!v || typeof v !== 'object') return null;
        const label = v.nama || v.nama_varian || v.label || v.varian || '';
        const price = v.harga ?? v.harga_jual ?? v.harga_idr ?? null;
        if (!label && (price === null || price === undefined)) return null;
        return { label: String(label || 'Varian').trim(), price: Number(price || 0) };
      })
      .filter(Boolean);
  }

  function pickTierCount(total, maxPhotos = 8) {
    const n = Math.min(maxPhotos, Math.max(0, Number(total) || 0));
    if (n === 0) return 0;
    if (n === 1) return 1;
    if (n === 2) return 2;
    if (n <= 5) return 4;
    if (n <= 7) return 6;
    return 8;
  }

  function getGridSpec(count, width, height) {
    const specs = {
      1: [[0, 0, 1, 1]],
      2: [
        [0, 0, 0.5, 1],
        [0.5, 0, 0.5, 1],
      ],
      4: [
        [0, 0, 0.5, 0.5],
        [0.5, 0, 0.5, 0.5],
        [0, 0.5, 0.5, 0.5],
        [0.5, 0.5, 0.5, 0.5],
      ],
      6: [
        [0, 0, 0.5, 0.3333],
        [0.5, 0, 0.5, 0.3333],
        [0, 0.3333, 0.5, 0.3333],
        [0.5, 0.3333, 0.5, 0.3333],
        [0, 0.6666, 0.5, 0.3334],
        [0.5, 0.6666, 0.5, 0.3334],
      ],
      8: [
        [0, 0, 0.5, 0.25],
        [0.5, 0, 0.5, 0.25],
        [0, 0.25, 0.5, 0.25],
        [0.5, 0.25, 0.5, 0.25],
        [0, 0.5, 0.5, 0.25],
        [0.5, 0.5, 0.5, 0.25],
        [0, 0.75, 0.5, 0.25],
        [0.5, 0.75, 0.5, 0.25],
      ],
    };
    const rects = specs[count] || specs[4];
    return rects.map(([rx, ry, rw, rh]) => ({
      x: rx * width,
      y: ry * height,
      w: rw * width,
      h: rh * height,
    }));
  }

  function buildCaption(item, opts = {}) {
    const fmtRp = typeof opts.fmtRp === 'function' ? opts.fmtRp : defaultFmtRp;
    const lines = [];
    lines.push(`*${item.nama_produk || item.id_produk}*`);

    const deskripsi = String(item.deskripsi || item.catatan || '').trim();
    if (deskripsi) lines.push(deskripsi);

    lines.push(`Harga: ${fmtRp(item.harga_jual)}`);

    const variants = extractVariants(item);
    if (variants.length) {
      lines.push('');
      lines.push('Varian:');
      variants.forEach((v) => {
        lines.push(`- ${v.label} - ${fmtRp(v.price)}`);
      });
    }

    const evTitle = String(opts.eventTitle || '').trim();
    if (evTitle && evTitle !== 'Memuat Event...') {
      lines.push('');
      lines.push(`Event: ${evTitle}`);
    }

    return lines.join('
');
  }

  function buildPublicShareUrl(item, opts = {}) {
    if (opts.shareUrl) return String(opts.shareUrl).trim();
    const publicBase = String(
      opts.publicBaseUrl ||
      global.JASTIPIN_PUBLIC_SHARE_BASE ||
      global.location?.origin ||
      ''
    ).replace(/\/+$/, '');

    const ev = opts.eventId ? `event=${encodeURIComponent(opts.eventId)}` : '';
    const pr = item?.id_produk ? `produk=${encodeURIComponent(item.id_produk)}` : '';
    const qs = [ev, pr].filter(Boolean).join('&');
    if (!publicBase) return '';
    return qs ? `${publicBase}/p.html?${qs}` : `${publicBase}/`;
  }

  function stripExistingUrls(text) {
    return String(text || '').replace(/https?:\/\/\S+/gi, '').replace(/
{3,}/g, '

').trim();
  }

  function buildCaptionWithLink(item, opts = {}) {
    const cleanBase = stripExistingUrls(buildCaption(item, opts));
    const url = buildPublicShareUrl(item, opts);
    if (!url) return cleanBase;
    if (cleanBase.includes(url)) return cleanBase;
    return `${cleanBase}

Lihat detail & foto lengkap:
${url}`;
  }

  function buildCandidateUrls(url) {
    const raw = String(url || '').trim();
    if (!raw) return [];
    const list = [raw];
    if (raw.includes('/storage/v1/object/public/')) {
      list.push(raw.replace('/storage/v1/object/public/', '/storage/v1/object/sign/'));
    } else if (raw.includes('/storage/v1/object/sign/')) {
      list.push(raw.split('?')[0].replace('/storage/v1/object/sign/', '/storage/v1/object/public/'));
    }
    return [...new Set(list)];
  }

  async function tryFetchDrawable(url) {
    const resp = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!resp.ok) throw new Error(`HTTP_${resp.status}`);
    const blob = await resp.blob();
    if (!blob || !blob.type.startsWith('image/')) throw new Error('NOT_IMAGE');
    if (typeof global.createImageBitmap === 'function') {
      const bmp = await global.createImageBitmap(blob);
      return {
        width: bmp.width,
        height: bmp.height,
        draw: (ctx, dx, dy, dw, dh) => ctx.drawImage(bmp, dx, dy, dw, dh),
        cleanup: () => { try { bmp.close(); } catch (_) {} },
      };
    }
    const objUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.decoding = 'async';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = objUrl;
    });
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, dx, dy, dw, dh) => ctx.drawImage(img, dx, dy, dw, dh),
      cleanup: () => URL.revokeObjectURL(objUrl),
    };
  }

  async function tryImgDrawable(url) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, dx, dy, dw, dh) => ctx.drawImage(img, dx, dy, dw, dh),
      cleanup: () => {},
    };
  }

  async function tryDomImgDrawable(url) {
    const imgs = Array.from(document.querySelectorAll('img'));
    const match = imgs.find((im) => im && im.complete && im.naturalWidth > 0 && (im.currentSrc === url || im.src === url));
    if (!match) throw new Error('NO_DOM_IMG');
    return {
      width: match.naturalWidth,
      height: match.naturalHeight,
      draw: (ctx, dx, dy, dw, dh) => ctx.drawImage(match, dx, dy, dw, dh),
      cleanup: () => {},
    };
  }

  async function tryProxyDrawable(url) {
    const proxyBase = String(global.JASTIPIN_IMAGE_PROXY || '').trim();
    if (!proxyBase) throw new Error('NO_PROXY');
    const sep = proxyBase.includes('?') ? '&' : '?';
    const proxyUrl = `${proxyBase}${sep}url=${encodeURIComponent(url)}`;
    return await tryFetchDrawable(proxyUrl);
  }

  async function loadDrawable(url) {
    const candidates = buildCandidateUrls(url);
    let lastErr = null;
    for (const u of candidates) {
      try { return await tryFetchDrawable(u); } catch (err) { lastErr = err; }
      try { return await tryImgDrawable(u); } catch (err2) { lastErr = err2; }
      try { return await tryDomImgDrawable(u); } catch (err3) { lastErr = err3; }
      try { return await tryProxyDrawable(u); } catch (err4) { lastErr = err4; }
    }
    console.warn('[Share] loadDrawable failed:', url, lastErr?.message || lastErr);
    throw lastErr || new Error('LOAD_FAILED');
  }

  let _logoPromise = null;
  function getLogoDrawable(logoUrl) {
    if (_logoPromise && _logoPromise.url === logoUrl) return _logoPromise.promise;
    const promise = loadDrawable(logoUrl).catch(() => null);
    _logoPromise = { url: logoUrl, promise };
    return promise;
  }

  async function resolvePhotosForItem(item) {
    const Media = global.JastipinMedia || {};
    if (typeof item?.refreshSignedUrls === 'function') {
      try {
        const refreshed = await item.refreshSignedUrls();
        const cleanRefreshed = (Array.isArray(refreshed) ? refreshed : []).filter(Boolean);
        if (cleanRefreshed.length) return cleanRefreshed;
      } catch (_) {}
    }

    const rawList = (
      Array.isArray(item?.gallery) && item.gallery.length
        ? item.gallery
        : (Array.isArray(item?.rawGallery) && item.rawGallery.length
            ? item.rawGallery
            : (item?.foto ? [item.foto] : (item?.rawFoto ? [item.rawFoto] : [])))
    ).filter(Boolean);

    if (!rawList.length) return [];
    if (typeof Media.hydrateGallery === 'function') {
      try {
        const hydrated = await Media.hydrateGallery(rawList, item?.id_produk || '');
        const clean = (Array.isArray(hydrated) ? hydrated : []).filter(Boolean);
        if (clean.length) return clean;
      } catch (_) {}
    }
    return rawList;
  }

  async function bakeAutoCollageBlob(item, channel = 'wa_feed', opts = {}) {
    const Media = global.JastipinMedia || {};
    const logoUrl = opts.logoUrl || (Media.getStoreLogoUrl ? Media.getStoreLogoUrl() : DEFAULT_LOGO_URL);
    const preset = CHANNEL_PRESETS[channel] || CHANNEL_PRESETS.wa_feed;

    const width = Number(opts.width) || preset.width;
    const height = Number(opts.height) || preset.height;
    const gap = Number(opts.gap) ?? 10;
    const quality = Number(opts.quality) || preset.quality;

    const rawPhotos = await resolvePhotosForItem(item);
    const tierCount = pickTierCount(rawPhotos.length, opts.maxPhotos || preset.maxPhotos);
    if (!tierCount) return null;

    const photos = rawPhotos.slice(0, tierCount);
    const cacheKey = `auto_v3::${channel}::${width}x${height}::${tierCount}::${logoUrl}::${photos.join('|')}`;
    if (bakedCache.has(cacheKey)) return await bakedCache.get(cacheKey);

    const job = (async () => {
      const drawables = new Array(photos.length).fill(null);
      let cursor = 0;
      async function worker() {
        while (cursor < photos.length) {
          const i = cursor++;
          try { drawables[i] = await loadDrawable(photos[i]); } catch (_) { drawables[i] = null; }
        }
      }
      await Promise.all(
        Array.from({ length: Math.min(BAKE_CONCURRENCY, photos.length) }, worker)
      );

      const loadedCount = drawables.filter(Boolean).length;
      if (loadedCount === 0) {
        throw new Error('ALL_PHOTOS_FAILED_CORS_OR_AUTH');
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, width, height);

      try {
        const rects = getGridSpec(tierCount, width, height);
        const validDrawables = drawables.filter(Boolean);
        rects.forEach((r, i) => {
          const d = drawables[i] || validDrawables[i % validDrawables.length];
          if (!d) return;
          const x = r.x + gap / 2;
          const y = r.y + gap / 2;
          const w = Math.max(1, r.w - gap);
          const h = Math.max(1, r.h - gap);

          const scale = Math.max(w / (d.width || 1), h / (d.height || 1));
          const sw = w / scale;
          const sh = h / scale;
          const sx = Math.max(0, ((d.width || 1) - sw) / 2);
          const sy = Math.max(0, ((d.height || 1) - sh) / 2);

          ctx.save();
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, 14);
          else ctx.rect(x, y, w, h);
          ctx.clip();

          const tmp = document.createElement('canvas');
          tmp.width = d.width || 1;
          tmp.height = d.height || 1;
          d.draw(tmp.getContext('2d'), 0, 0, tmp.width, tmp.height);
          ctx.drawImage(tmp, sx, sy, sw, sh, x, y, w, h);
          ctx.restore();
        });

        const logo = await getLogoDrawable(logoUrl);
        if (logo) {
          const size = Math.round(Math.min(width, height) * 0.2);
          ctx.save();
          ctx.globalAlpha = 0.65;
          logo.draw(ctx, width / 2 - size / 2, height / 2 - size / 2, size, size);
          ctx.restore();
        }

        return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
      } finally {
        drawables.forEach((d) => { if (d && d.cleanup) d.cleanup(); });
      }
    })();

    bakedCache.set(cacheKey, job);
    try {
      const res = await job;
      if (!res) bakedCache.delete(cacheKey);
      else bakedCache.set(cacheKey, Promise.resolve(res));
      return res;
    } catch (err) {
      bakedCache.delete(cacheKey);
      throw err;
    }
  }

  function canShareFiles(files) {
    if (!global.navigator || typeof global.navigator.share !== 'function') return false;
    if (!Array.isArray(files) || !files.length) return false;
    if (typeof global.navigator.canShare === 'function') {
      try { return Boolean(global.navigator.canShare({ files })); } catch (_) { return false; }
    }
    return true;
  }

  async function copyCaptionQuietly(text) {
    try { await global.navigator?.clipboard?.writeText(text); return true; } catch (_) { return false; }
  }

  async function shareByChannel(item, channel = 'wa_feed', opts = {}) {
    const preset = CHANNEL_PRESETS[channel] || CHANNEL_PRESETS.wa_feed;
    const shareUrl = buildPublicShareUrl(item, opts);
    const captionWithLink = buildCaptionWithLink(item, opts);
    const slug = String(item?.id_produk || 'produk').replace(/[^a-zA-Z0-9_-]/g, '_');

    let files = [];
    let bakeError = '';
    let tierCount = 0;

    try {
      const photos = await resolvePhotosForItem(item);
      tierCount = pickTierCount(photos.length, opts.maxPhotos || preset.maxPhotos);
      const blob = await bakeAutoCollageBlob({ ...item, gallery: photos }, channel, opts);
      if (blob) {
        files = [new File([blob], `${slug}_${channel}_${tierCount}p.jpg`, { type: 'image/jpeg' })];
      }
    } catch (err) {
      bakeError = err?.message || 'bake_failed';
    }

    const copied = await copyCaptionQuietly(captionWithLink);

    if (canShareFiles(files)) {
      try {
        await global.navigator.share({ files, text: captionWithLink });
        return { mode: 'native', channel, tierCount, filesCount: files.length, copied, shareUrl, caption: captionWithLink, bakeError };
      } catch (err) {
        if (err?.name === 'AbortError') return { mode: 'aborted', channel, tierCount, filesCount: files.length, copied, shareUrl };
      }
    }

    if (global.navigator && typeof global.navigator.share === 'function' && shareUrl) {
      try {
        await global.navigator.share({ title: item?.nama_produk || 'Produk', text: stripExistingUrls(buildCaption(item, opts)), url: shareUrl });
        return { mode: 'native_link_only', channel, tierCount: 0, filesCount: 0, copied, shareUrl, caption: captionWithLink, bakeError };
      } catch (err) {
        if (err?.name === 'AbortError') return { mode: 'aborted', channel, tierCount: 0, filesCount: 0, copied, shareUrl };
      }
    }

    return { mode: 'clipboard_only', channel, tierCount, filesCount: 0, copied, shareUrl, caption: captionWithLink, bakeError };
  }

  global.JastipinShare = {
    CHANNEL_PRESETS,
    pickTierCount,
    buildCaption,
    buildPublicShareUrl,
    buildCaptionWithLink,
    extractVariants,
    resolvePhotosForItem,
    bakeAutoCollageBlob,
    shareByChannel,
  };
})(window);
