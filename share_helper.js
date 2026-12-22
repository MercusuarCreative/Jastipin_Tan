// share_helper.js — Standalone share helper untuk Jastipin_Tan (WA Feed, WA Story, IG Feed, IG Status)
// Memuat logika bake watermark ke foto produk + penyusunan caption + Web Share API / fallback download.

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

    return lines.join('
');
  }

  async function loadImage(url) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    return img;
  }

  async function bakeWatermarkedBlob(photoUrl, logoUrl = DEFAULT_LOGO_URL) {
    const photoImg = await loadImage(photoUrl);
    const canvas = document.createElement('canvas');
    canvas.width = photoImg.naturalWidth || photoImg.width;
    canvas.height = photoImg.naturalHeight || photoImg.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(photoImg, 0, 0, canvas.width, canvas.height);

    try {
      const logoImg = await loadImage(logoUrl);
      const size = Math.round(Math.min(canvas.width, canvas.height) * 0.18);
      const pad = Math.round(size * 0.16);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.beginPath();
      ctx.arc(cx, cy, size / 2 + pad, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.55;
      ctx.drawImage(logoImg, cx - size / 2, cy - size / 2, size, size);
      ctx.restore();
    } catch (_) {
      // Fallback ke foto yang sudah tergambar bila logo gagal CORS/load
    }

    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
  }

  async function bakeGalleryFiles(item, logoUrl = DEFAULT_LOGO_URL) {
    const photos = (
      Array.isArray(item?.gallery) && item.gallery.length
        ? item.gallery
        : (item?.foto ? [item.foto] : [])
    ).filter(Boolean);

    const slug = String(item?.id_produk || 'produk').replace(/[^a-zA-Z0-9_-]/g, '_');
    const files = [];

    for (let i = 0; i < photos.length; i++) {
      try {
        const blob = await bakeWatermarkedBlob(photos[i], logoUrl);
        if (blob) {
          files.push(new File([blob], `${slug}_${i + 1}.jpg`, { type: 'image/jpeg' }));
        }
      } catch (_) {
        // Lewati foto yang gagal CORS/load
      }
    }

    return { files, totalPhotos: photos.length };
  }

  async function shareToWaFeed(item, opts = {}) {
    const Media = global.JastipinMedia || {};
    const logoUrl = opts.logoUrl || (Media.getStoreLogoUrl ? Media.getStoreLogoUrl() : DEFAULT_LOGO_URL);
    const caption = buildCaption(item, opts);
    const { files, totalPhotos } = await bakeGalleryFiles(item, logoUrl);

    if (global.navigator?.share && files.length && (!global.navigator.canShare || global.navigator.canShare({ files }))) {
      try {
        await global.navigator.share({ files, text: caption });
        return { mode: 'native', filesCount: files.length, totalPhotos, caption };
      } catch (err) {
        if (err?.name === 'AbortError') {
          return { mode: 'aborted', filesCount: files.length, totalPhotos, caption };
        }
      }
    }

    try {
      await global.navigator?.clipboard?.writeText(caption);
    } catch (_) {}

    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    });

    return { mode: 'fallback', filesCount: files.length, totalPhotos, caption };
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
    bakeGalleryFiles,
    shareToWaFeed,
    copyChannelCaption,
  };
})(window);
