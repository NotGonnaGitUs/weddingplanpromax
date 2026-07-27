/**
 * Loads Higgsfield-backed (or procedural fallback) vendor hero images from static assets.
 * Paths: assets/vendors/{seed}/{slug}.{webp,jpg,png,jpeg}
 */
window.VendorVisuals = (function () {
  const cache = new Map();
  const EXTS = ['.webp', '.jpg', '.jpeg', '.png'];

  /** Map plan / marketplace category labels → asset filename slug. */
  const CATEGORY_SLUGS = {
    travel: 'travel',
    venue: 'venue',
    catering: 'catering',
    caterer: 'catering',
    flowers: 'flowers',
    florist: 'flowers',
    music: 'music',
  };

  function categorySlug(category) {
    const key = String(category || '')
      .trim()
      .toLowerCase();
    return CATEGORY_SLUGS[key] || key.replace(/\s+/g, '-');
  }

  function candidateUrls(seedId, category) {
    const seed = seedId || 'priya-arjun';
    const slug = categorySlug(category);
    return EXTS.map((ext) => `assets/vendors/${seed}/${slug}${ext}`);
  }

  function probeUrl(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(url);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  async function firstExistingUrl(urls) {
    for (const u of urls) {
      const hit = await probeUrl(u);
      if (hit) return hit;
    }
    return null;
  }

  function fallbackDataUrl(category, couple, vendor) {
    const accent = couple?.palette?.accent || '#C9A267';
    const glow = couple?.palette?.glow || '#E0447C';
    const label = vendor?.name || category || 'Vendor';
    const safe = String(label)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">` +
      `<defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">` +
      `<stop offset="0%" stop-color="#1a1828"/><stop offset="55%" stop-color="${accent}" stop-opacity="0.4"/>` +
      `<stop offset="100%" stop-color="#0f1418"/></linearGradient></defs>` +
      `<rect width="640" height="360" fill="url(#bg)"/>` +
      `<circle cx="520" cy="80" r="90" fill="${glow}" opacity="0.18"/>` +
      `<text x="40" y="300" fill="rgba(250,247,242,.85)" font-family="Georgia,serif" font-size="28">${safe}</text>` +
      `</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  async function fetchVisual(seedId, category, couple, vendor) {
    const seed = couple?.seedId || seedId || 'priya-arjun';
    const key = `${seed}/${categorySlug(category)}`;
    if (cache.has(key)) return cache.get(key);

    const promise = firstExistingUrl(candidateUrls(seed, category)).then((url) => {
      if (url) return { url, source: 'higgsfield', prompt: null };
      return {
        url: fallbackDataUrl(category, couple, vendor),
        source: 'fallback',
        prompt: null,
      };
    });

    cache.set(key, promise);
    return promise;
  }

  async function loadHeroImage(imgEl, badgeEl, seedId, category, couple, vendor) {
    if (!imgEl) return;
    imgEl.classList.add('vd-hero-loading');
    imgEl.removeAttribute('src');
    if (badgeEl) badgeEl.textContent = 'Generating preview…';

    const data = await fetchVisual(seedId, category, couple, vendor);
    if (data.url) {
      imgEl.src = data.url;
      imgEl.onload = () => imgEl.classList.remove('vd-hero-loading');
      if (imgEl.complete) imgEl.classList.remove('vd-hero-loading');
    } else {
      imgEl.classList.remove('vd-hero-loading');
    }

    if (badgeEl) {
      const labels = {
        higgsfield: 'Higgsfield AI',
        fallback: 'Procedural preview',
        offline: 'Offline mode',
      };
      badgeEl.textContent = labels[data.source] || data.source;
      badgeEl.dataset.source = data.source;
    }
    return data;
  }

  function prefetchForCouple(couple) {
    if (!couple?.vendors) return;
    const seed = couple.seedId || 'priya-arjun';
    couple.vendors.forEach((v) => fetchVisual(seed, v.category, couple, v));
  }

  return { fetchVisual, loadHeroImage, prefetchForCouple, categorySlug };
})();
