// share_helper.js — Fast standalone share helper untuk Jastipin_Tan (WA Feed, WA Story, IG Feed, IG Status)
// Fitur:
// - Cache hasil bake watermark di memori (instan saat share ulang)
// - Bounded worker pool (concurrency 3) untuk multi-foto tanpa bikin HP freeze
// - Watermark tanpa lingkaran putih (langsung drawImage logo transparan)
// - Mode 1 foto (default WA Feed) & mode banyak foto (shareGalleryToWaFeed)

(function (global) {
  'use strict';

  const DEFAULT_LOGO_URL = '/logo-jastipin-tan.png?v=20261220';
  const MAX_SHARE_PHOTOS = 6;
  const BAKE_CONCURRENCY = 3;
  const bakedCache = new Map(); // key: `${photoUrl}::${logoUrl}::${maxDim}` -> File/Blob promise or Blob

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

    return lines.join('\n');
  }

  async function loadDrawable(url) {
    try {
      const resp = await fetch(url, { mode: 'cors', credentials: 'omit' });
      if (resp.ok) {
        const blob = await resp.blob();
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
    } catch (_) {}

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

  let _logoPromise = null;
  function getLogoDrawable(logoUrl) {
    if (_logoPromise && _logoPromise.url === logoUrl) return _logoPromise.promise;
    const promise = loadDrawable(logoUrl).catch(() => null);
    _logoPromise = { url: logoUrl, promise };
    return promise;
  }

  async function bakeWatermarkedBlob(photoUrl, logoUrl = DEFAULT_LOGO_URL, opts = {}) {
    const maxDim = Number(opts.maxDim) || 1280;
    const quality = Number(opts.quality) || 0.86;
    const cacheKey = `${photoUrl}::${logoUrl}::${maxDim}::${quality}`;

    if (bakedCache.has(cacheKey)) {
      return await bakedCache.get(cacheKey);
    }

    const job = (async () => {
      const photo = await loadDrawable(photoUrl);
      try {
        const scale = Math.min(1, maxDim / Math.max(photo.width || 1, photo.height || 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round((photo.width || 1) * scale));
        canvas.height = Math.max(1, Math.round((photo.height || 1) * scale));
        const ctx = canvas.getContext('2d');
        photo.draw(ctx, 0, 0, canvas.width, canvas.height);

        const logo = await getLogoDrawable(logoUrl);
        if (logo) {
          const size = Math.round(Math.min(canvas.width, canvas.height) * 0.25);
          const cx = canvas.width / 2;
          const cy = canvas.height / 2;
          ctx.save();
          ctx.globalAlpha = 0.6;
          logo.draw(ctx, cx - size / 2, cy - size / 2, size, size);
          ctx.restore();
        }

        return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
      } finally {
        photo.cleanup();
      }
    })();

    bakedCache.set(cacheKey, job);
    const result = await job;
    if (!result) bakedCache.delete(cacheKey);
    else bakedCache.set(cacheKey, Promise.resolve(result));
    return result;
  }

  async function bakeGalleryFiles(item, logoUrl = DEFAULT_LOGO_URL, opts = {}) {
    const limit = Number(opts.maxPhotos) || MAX_SHARE_PHOTOS;
    const photos = (
      Array.isArray(item?.gallery) && item.gallery.length
        ? item.gallery
        : (item?.foto ? [item.foto] : [])
    ).filter(Boolean).slice(0, limit);

    const slug = String(item?.id_produk || 'produk').replace(/[^a-zA-Z0-9_-]/g, '_');
    const files = new Array(photos.length);
    let failedCount = 0;
    let cursor = 0;

    async function worker() {
      while (cursor < photos.length) {
        const idx = cursor++;
        try {
          const blob = await bakeWatermarkedBlob(photos[idx], logoUrl, opts);
          if (blob) {
            files[idx] = new File([blob], `${slug}_${idx + 1}.jpg`, { type: 'image/jpeg' });
          } else {
            failedCount++;
          }
        } catch (_) {
          failedCount++;
        }
      }
    }

    const workers = Array.from({ length: Math.min(BAKE_CONCURRENCY, Math.max(1, photos.length)) }, worker);
    await Promise.all(workers);

    return {
      files: files.filter(Boolean),
      totalPhotos: photos.length,
      failedCount,
    };
  }

  function canShareFiles(files) {
    if (!global.navigator || typeof global.navigator.share !== 'function') return false;
    if (!Array.isArray(files) || !files.length) return false;
    if (typeof global.navigator.canShare === 'function') {
      try {
        return Boolean(global.navigator.canShare({ files }));
      } catch (_) {
        return false;
      }
    }
    return true;
  }

  async function copyCaptionQuietly(caption) {
    try {
      await global.navigator?.clipboard?.writeText(caption);
      return true;
    } catch (_) {
      return false;
    }
  }

  async function shareFilesWithCaption(files, caption, meta = {}) {
    const copied = await copyCaptionQuietly(caption);

    if (canShareFiles(files)) {
      try {
        await global.navigator.share({ files, text: caption });
        return { mode: 'native', filesCount: files.length, copied, caption, ...meta };
      } catch (err) {
        if (err?.name === 'AbortError') {
          return { mode: 'aborted', filesCount: files.length, copied, caption, ...meta };
        }
        if (files.length > 1 && canShareFiles([files[0]])) {
          try {
            await global.navigator.share({ files: [files[0]], text: caption });
            return { mode: 'native_single', filesCount: 1, copied, caption, ...meta };
          } catch (err2) {
            if (err2?.name === 'AbortError') {
              return { mode: 'aborted', filesCount: files.length, copied, caption, ...meta };
            }
          }
        }
        try {
          await global.navigator.share({ files: [files[0]] });
          return { mode: 'native_files_only', filesCount: 1, copied, caption, ...meta };
        } catch (err3) {
          if (err3?.name === 'AbortError') {
            return { mode: 'aborted', filesCount: files.length, copied, caption, ...meta };
          }
        }
      }
    }

    return {
      mode: 'clipboard_only',
      reason: !global.navigator?.share ? 'no_navigator_share' : (!files.length ? 'no_files_baked' : 'can_share_false'),
      copied,
      filesCount: files.length,
      caption,
      ...meta,
    };
  }

  async function shareToWaFeed(item, opts = {}) {
    const Media = global.JastipinMedia || {};
    const logoUrl = opts.logoUrl || (Media.getStoreLogoUrl ? Media.getStoreLogoUrl() : DEFAULT_LOGO_URL);
    const caption = buildCaption(item, opts);
    const photoUrl = (Array.isArray(item?.gallery) && item.gallery[0]) || item?.foto || '';
    const slug = String(item?.id_produk || 'produk').replace(/[^a-zA-Z0-9_-]/g, '_');

    let files = [];
    let bakeError = '';
    if (photoUrl) {
      try {
        const blob = await bakeWatermarkedBlob(photoUrl, logoUrl, { maxDim: 1280, quality: 0.88 });
        if (blob) files = [new File([blob], `${slug}_1.jpg`, { type: 'image/jpeg' })];
      } catch (err) {
        bakeError = err?.message || 'bake_failed';
      }
    }

    return await shareFilesWithCaption(files, caption, { bakeError, totalPhotos: photoUrl ? 1 : 0 });
  }

  async function shareGalleryToWaFeed(item, opts = {}) {
    const Media = global.JastipinMedia || {};
    const logoUrl = opts.logoUrl || (Media.getStoreLogoUrl ? Media.getStoreLogoUrl() : DEFAULT_LOGO_URL);
    const caption = buildCaption(item, opts);
    const { files, totalPhotos, failedCount } = await bakeGalleryFiles(item, logoUrl, {
      maxDim: 1080,
      quality: 0.82,
      maxPhotos: opts.maxPhotos || MAX_SHARE_PHOTOS,
    });
    return await shareFilesWithCaption(files, caption, { totalPhotos, failedCount });
  }

  async function copyChannelCaption(item, opts = {}) {
    const caption = buildCaption(item, opts);
    const copied = await copyCaptionQuietly(caption);
    return { copied, caption };
  }


  function buildShareUrl(item, opts = {}) {
    if (opts.shareUrl) return String(opts.shareUrl);
    try {
      const u = new URL(global.location.href);
      if (opts.eventId) u.searchParams.set('event', String(opts.eventId));
      if (item?.id_produk) u.searchParams.set('produk', String(item.id_produk));
      // Prefer public product/event page if available
      const base = global.location.origin || '';
      const ev = opts.eventId ? `event=${encodeURIComponent(opts.eventId)}` : '';
      const pr = item?.id_produk ? `produk=${encodeURIComponent(item.id_produk)}` : '';
      const qs = [ev, pr].filter(Boolean).join('&');
      return qs ? `${base}/event_detail.html?${qs}` : u.toString();
    } catch (_) {
      return '';
    }
  }

  function buildCaptionWithLink(item, opts = {}) {
    const baseCaption = buildCaption(item, opts);
    const url = buildShareUrl(item, opts);
    if (!url) return baseCaption;
    return `${baseCaption}\n\nLihat detail & foto lengkap:\n${url}`;
  }

  async function bakeCollageBlob(item, logoUrl = DEFAULT_LOGO_URL, opts = {}) {
    const maxPhotos = Math.min(6, Math.max(2, Number(opts.maxPhotos) || 4));
    const photos = (
      Array.isArray(item?.gallery) && item.gallery.length
        ? item.gallery
        : (item?.foto ? [item.foto] : [])
    ).filter(Boolean).slice(0, maxPhotos);

    if (!photos.length) return null;
    if (photos.length === 1) {
      return await bakeWatermarkedBlob(photos[0], logoUrl, { maxDim: 1280, quality: 0.86 });
    }

    const canvasW = Number(opts.width) || 1200;
    const canvasH = Number(opts.height) || 1200;
    const gap = Number(opts.gap) || 12;
    const cols = photos.length <= 2 ? 2 : 2;
    const rows = Math.ceil(photos.length / cols);
    const cellW = Math.floor((canvasW - gap * (cols + 1)) / cols);
    const cellH = Math.floor((canvasH - gap * (rows + 1)) / rows);

    const drawables = await Promise.all(
      photos.map(async (u) => {
        try { return await loadDrawable(u); } catch (_) { return null; }
      })
    );

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvasW, canvasH);

    try {
      drawables.forEach((d, i) => {
        if (!d) return;
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = gap + col * (cellW + gap);
        const y = gap + row * (cellH + gap);

        // Cover crop inside cell
        const scale = Math.max(cellW / (d.width || 1), cellH / (d.height || 1));
        const sw = cellW / scale;
        const sh = cellH / scale;
        const sx = Math.max(0, ((d.width || 1) - sw) / 2);
        const sy = Math.max(0, ((d.height || 1) - sh) / 2);

        ctx.save();
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(x, y, cellW, cellH, 14) : ctx.rect(x, y, cellW, cellH);
        ctx.clip();
        ctx.drawImage ? null : null;
        // Use drawable helper via temp/direct draw
        const tmp = document.createElement('canvas');
        tmp.width = d.width || 1;
        tmp.height = d.height || 1;
        d.draw(tmp.getContext('2d'), 0, 0, tmp.width, tmp.height);
        ctx.drawImage(tmp, sx, sy, sw, sh, x, y, cellW, cellH);
        ctx.restore();
      });

      const logo = await getLogoDrawable(logoUrl);
      if (logo) {
        const size = Math.round(Math.min(canvasW, canvasH) * 0.22);
        ctx.save();
        ctx.globalAlpha = 0.65;
        logo.draw(ctx, canvasW / 2 - size / 2, canvasH / 2 - size / 2, size, size);
        ctx.restore();
      }

      return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', Number(opts.quality) || 0.85));
    } finally {
      drawables.forEach((d) => { if (d && d.cleanup) d.cleanup(); });
    }
  }

  async function shareCollageToWaFeed(item, opts = {}) {
    const Media = global.JastipinMedia || {};
    const logoUrl = opts.logoUrl || (Media.getStoreLogoUrl ? Media.getStoreLogoUrl() : DEFAULT_LOGO_URL);
    const caption = buildCaptionWithLink(item, opts);
    const shareUrl = buildShareUrl(item, opts);
    const slug = String(item?.id_produk || 'produk').replace(/[^a-zA-Z0-9_-]/g, '_');

    let files = [];
    let bakeError = '';
    try {
      const blob = await bakeCollageBlob(item, logoUrl, { maxPhotos: opts.maxPhotos || 4 });
      if (blob) files = [new File([blob], `${slug}_collage.jpg`, { type: 'image/jpeg' })];
    } catch (err) {
      bakeError = err?.message || 'collage_failed';
    }

    const copied = await copyCaptionQuietly(caption);
    if (canShareFiles(files)) {
      try {
        await global.navigator.share({ files, text: caption, url: shareUrl || undefined });
        return { mode: 'native', filesCount: files.length, copied, caption, shareUrl, bakeError };
      } catch (err) {
        if (err?.name === 'AbortError') return { mode: 'aborted', filesCount: files.length, copied, caption, shareUrl };
      }
    }

    if (global.navigator && typeof global.navigator.share === 'function' && shareUrl) {
      try {
        await global.navigator.share({ title: item?.nama_produk || 'Produk', text: caption, url: shareUrl });
        return { mode: 'native_link_only', filesCount: 0, copied, caption, shareUrl, bakeError };
      } catch (err) {
        if (err?.name === 'AbortError') return { mode: 'aborted', filesCount: 0, copied, caption, shareUrl };
      }
    }

    return { mode: 'clipboard_only', copied, caption, shareUrl, bakeError };
  }

  global.JastipinShare = {
    buildCaption,
    extractVariants,
    bakeWatermarkedBlob,
    bakeGalleryFiles,
    shareToWaFeed,
    shareGalleryToWaFeed,
    copyChannelCaption,
    buildShareUrl,
    buildCaptionWithLink,
    bakeCollageBlob,
    shareCollageToWaFeed,
  };
})(window);
