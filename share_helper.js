// share_helper.js — Standalone share helper untuk Jastipin_Tan (WA Feed, WA Story, IG Feed, IG Status)
// Perbaikan utama:
// 1. Watermark tanpa lingkaran putih (langsung drawImage logo transparan).
// 2. Fetch foto & logo via fetch()->blob() + createImageBitmap / ObjectURL agar tidak gagal CORS/tainted canvas
//    pada Supabase signed/public URL, lalu fallback ke direct URL / proxy jika perlu.
// 3. Native Web Share API (navigator.share({ files, text })) dengan pengecekan canShare yang aman.
// 4. Fallback cerdas untuk Desktop / browser yang memblokir share file:
//    - Salin caption ke clipboard
//    - Buka WhatsApp Web / intent dengan teks caption (jika WA Feed) + tampilkan debug alasan jika gagal.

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
    // Coba fetch blob dulu (lebih stabil untuk Supabase Storage & menghindari tainted canvas)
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
        } catch (e) {
          URL.revokeObjectURL(objUrl);
        }
      }
    } catch (_) {}

    // Fallback ke <img> dengan crossOrigin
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
      const canvas = document.createElement('canvas');
      canvas.width = photoImg.naturalWidth || photoImg.width;
      canvas.height = photoImg.naturalHeight || photoImg.height;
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

      return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    } finally {
      cleanup();
    }
  }

  async function bakeGalleryFiles(item, logoUrl = DEFAULT_LOGO_URL) {
    const photos = (
      Array.isArray(item?.gallery) && item.gallery.length
        ? item.gallery
        : (item?.foto ? [item.foto] : [])
    ).filter(Boolean);

    const slug = String(item?.id_produk || 'produk').replace(/[^a-zA-Z0-9_-]/g, '_');
    const files = [];
    let failedCount = 0;

    for (let i = 0; i < photos.length; i++) {
      try {
        const blob = await bakeWatermarkedBlob(photos[i], logoUrl);
        if (blob) {
          files.push(new File([blob], `${slug}_${i + 1}.jpg`, { type: 'image/jpeg' }));
        } else {
          failedCount++;
        }
      } catch (_) {
        failedCount++;
      }
    }

    return { files, totalPhotos: photos.length, failedCount };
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

  async function shareToWaFeed(item, opts = {}) {
    const Media = global.JastipinMedia || {};
    const logoUrl = opts.logoUrl || (Media.getStoreLogoUrl ? Media.getStoreLogoUrl() : DEFAULT_LOGO_URL);
    const caption = buildCaption(item, opts);
    const { files, totalPhotos, failedCount } = await bakeGalleryFiles(item, logoUrl);

    // 1. Coba share files + text (standar Android Chrome / PWA)
    if (canShareFiles(files)) {
      try {
        await global.navigator.share({ files, text: caption });
        return { mode: 'native', filesCount: files.length, totalPhotos, failedCount, caption };
      } catch (err) {
        if (err?.name === 'AbortError') {
          return { mode: 'aborted', filesCount: files.length, totalPhotos, failedCount, caption };
        }
        // 2. Beberapa WebView/browser menolak share banyak file sekaligus -> coba 1 foto pertama
        if (files.length > 1 && canShareFiles([files[0]])) {
          try {
            await global.navigator.share({ files: [files[0]], text: caption });
            return { mode: 'native_single', filesCount: 1, totalPhotos, failedCount, caption };
          } catch (err2) {
            if (err2?.name === 'AbortError') {
              return { mode: 'aborted', filesCount: files.length, totalPhotos, failedCount, caption };
            }
          }
        }
      }
    }

    // 3. Fallback: salin caption ke clipboard (tanpa auto-download)
    let copied = false;
    try {
      await global.navigator?.clipboard?.writeText(caption);
      copied = true;
    } catch (_) {}

    const reason = !global.navigator?.share
      ? 'no_navigator_share'
      : (!files.length ? 'no_files_baked' : 'can_share_false');

    return { mode: 'clipboard_only', reason, copied, filesCount: files.length, totalPhotos, failedCount, caption };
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
