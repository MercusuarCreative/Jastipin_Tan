// share_helper.js — Standalone share helper untuk Jastipin_Tan (WA Feed, WA Story, IG Feed, IG Status)
// Mode: 1 foto ber-watermark (tanpa lingkaran putih) + caption siap share ke WA.

(function (global) {
  'use strict';

  const DEFAULT_LOGO_URL = '/logo-jastipin-tan.png?v=20261220';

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

  async function loadImageViaFetchOrImg(url) {
    try {
      const resp = await fetch(url, { mode: 'cors', credentials: 'omit' });
      if (resp.ok) {
        const blob = await resp.blob();
        const objUrl = URL.createObjectURL(blob);
        try {
          const img = new Image();
          img.decoding = 'async';
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = objUrl;
          });
          return { img, cleanup: () => URL.revokeObjectURL(objUrl) };
        } catch (_) {
          URL.revokeObjectURL(objUrl);
        }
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
    return { img, cleanup: () => {} };
  }

  async function bakeWatermarkedBlob(photoUrl, logoUrl = DEFAULT_LOGO_URL) {
    const { img: photoImg, cleanup } = await loadImageViaFetchOrImg(photoUrl);
    try {
      const maxDim = 1280;
      const natW = photoImg.naturalWidth || photoImg.width;
      const natH = photoImg.naturalHeight || photoImg.height;
      const scale = Math.min(1, maxDim / Math.max(natW, natH));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(natW * scale));
      canvas.height = Math.max(1, Math.round(natH * scale));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(photoImg, 0, 0, canvas.width, canvas.height);

      try {
        const { img: logoImg, cleanup: cleanupLogo } = await loadImageViaFetchOrImg(logoUrl);
        try {
          const size = Math.round(Math.min(canvas.width, canvas.height) * 0.26);
          const cx = canvas.width / 2;
          const cy = canvas.height / 2;
          ctx.save();
          ctx.globalAlpha = 0.62;
          ctx.drawImage(logoImg, cx - size / 2, cy - size / 2, size, size);
          ctx.restore();
        } finally {
          cleanupLogo();
        }
      } catch (_) {}

      return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
    } finally {
      cleanup();
    }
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

  async function shareSinglePhotoToWaFeed(item, opts = {}) {
    const Media = global.JastipinMedia || {};
    const logoUrl = opts.logoUrl || (Media.getStoreLogoUrl ? Media.getStoreLogoUrl() : DEFAULT_LOGO_URL);
    const caption = buildCaption(item, opts);
    const photoUrl = (Array.isArray(item?.gallery) && item.gallery[0]) || item?.foto || '';
    const slug = String(item?.id_produk || 'produk').replace(/[^a-zA-Z0-9_-]/g, '_');

    let files = [];
    let bakeError = '';
    if (photoUrl) {
      try {
        const blob = await bakeWatermarkedBlob(photoUrl, logoUrl);
        if (blob) files = [new File([blob], `${slug}_1.jpg`, { type: 'image/jpeg' })];
      } catch (err) {
        bakeError = err?.message || 'bake_failed';
      }
    }

    // Copy caption dulu sebagai cadangan bila share sheet OS tidak menyertakan text
    let copied = false;
    try {
      await global.navigator?.clipboard?.writeText(caption);
      copied = true;
    } catch (_) {}

    if (canShareFiles(files)) {
      try {
        await global.navigator.share({ files, text: caption });
        return { mode: 'native', filesCount: 1, copied, caption };
      } catch (err) {
        if (err?.name === 'AbortError') {
          return { mode: 'aborted', filesCount: 1, copied, caption };
        }
        // Retry tanpa text (beberapa WA/Android share sheet menolak files + text)
        try {
          await global.navigator.share({ files });
          return { mode: 'native_files_only', filesCount: 1, copied, caption };
        } catch (err2) {
          if (err2?.name === 'AbortError') {
            return { mode: 'aborted', filesCount: 1, copied, caption };
          }
        }
      }
    }

    return {
      mode: 'clipboard_only',
      reason: !global.navigator?.share ? 'no_navigator_share' : (!files.length ? 'no_files_baked' : 'can_share_false'),
      bakeError,
      copied,
      filesCount: files.length,
      caption,
    };
  }

  async function copyChannelCaption(item, opts = {}) {
    const caption = buildCaption(item, opts);
    try {
      await global.navigator?.clipboard?.writeText(caption);
      return { copied: true, caption };
    } catch (_) {
      return { copied: false, caption };
    }
  }

  global.JastipinShare = {
    buildCaption,
    extractVariants,
    bakeWatermarkedBlob,
    shareToWaFeed: shareSinglePhotoToWaFeed,
    shareSinglePhotoToWaFeed,
    copyChannelCaption,
  };
})(window);
