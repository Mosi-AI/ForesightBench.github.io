// CDN delivery only. Keep navigation and the fallback origin on GitHub Pages.
(() => {
  const root = new URL('./', document.currentScript.src);
  const edge = 'https://foresightbench-40c9488.b-cdn.net/';
  const local = url => root.href + url.slice(edge.length);
  let direct = false;
  const asset = path => (direct ? root.href : edge) + path;
  window.fbAsset = asset;

  // A failed CDN request should not make future task previews depend on it.
  function resetLinks() {
    for (const link of document.querySelectorAll('a[href], video[poster]')) {
      const key = link.localName === 'a' ? 'href' : 'poster';
      if (link[key].startsWith(edge)) link[key] = local(link[key]);
    }
  }

  function useOrigin() {
    if (direct) return;
    direct = true;
    document.querySelector('base[data-cdn]')?.remove();
    resetLinks();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', resetLinks, { once: true });
    }
  }

  function retry(el) {
    const key = el.hasAttribute('href') ? 'href' : 'src';
    const url = el.currentSrc || el[key]?.baseVal || el[key];
    if (typeof url !== 'string' || !url.startsWith(edge)) return;
    useOrigin();
    const backup = local(url);
    if (el.localName === 'script') {
      const script = document.createElement('script');
      script.type = el.type;
      script.src = backup;
      el.replaceWith(script);
    } else if (el.localName === 'source' || el.localName === 'video') {
      const video = el.localName === 'source' ? el.parentElement : el;
      if (!video || video.src === backup) return;
      const time = video.currentTime;
      const resume = !video.paused || (video.error && video.played.length > 0);
      video.src = backup;
      if (time) video.currentTime = time;
      if (resume) video.play().catch(() => {});
    } else {
      if (el.hasAttribute('srcset')) el.removeAttribute('srcset');
      el.setAttribute(key, backup);
    }
  }
  window.addEventListener('error', e => {
    if (e.target instanceof Element) retry(e.target);
  }, true);

  // A cross-origin download link needs a same-origin blob to preserve "download".
  document.addEventListener('click', async e => {
    const link = e.target.closest?.('a[download]');
    if (!link || !link.href.startsWith(edge)) return;
    e.preventDefault();
    const a = document.createElement('a');
    a.download = link.download;
    const url = link.href;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('CDN download unavailable');
      a.href = URL.createObjectURL(await response.blob());
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch {
      a.href = local(url);
    }
    a.click();
  });

  // Only the Playground resolves its relative data and mesh URLs via <base>.
  if (!document.currentScript.hasAttribute('data-play')) return;
  const request = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input, document.baseURI);
    if (!url.href.startsWith(edge) || (init?.method || input.method || 'GET') !== 'GET') {
      return request(input, init);
    }
    if (!direct) {
      try {
        const response = await request(input, init);
        if (response.ok) return response;
      } catch (e) {
        if (e.name === 'AbortError') throw e;
      }
      useOrigin();
    }
    const backup = local(url.href);
    return request(input instanceof Request ? new Request(backup, input) : backup, init);
  };
})();
