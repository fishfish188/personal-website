const base = 'https://hardhardfish.dpdns.org/';

export const posterMedia = Object.fromEntries(
  ['watermelon', 'cola', 'chair', 'flower', 'city-food'].map((name) => [name, {
    src: `${base}${name}.mp4`,
    poster: `${base}${name}-cover.webp`,
  }]),
);

export function createPosterVideoPreloader({ timeout = 20000, createVideo = () => document.createElement('video') } = {}) {
  const requests = new Map();
  return (src) => {
    if (requests.has(src)) return requests.get(src);
    const video = createVideo();
    const request = new Promise((resolve) => {
      let finished = false;
      const finish = (success) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        video.oncanplaythrough = null;
        video.onerror = null;
        video.removeAttribute('src');
        video.load();
        if (!success) requests.delete(src);
        resolve(success);
      };
      const timer = setTimeout(() => finish(false), timeout);
      video.preload = 'auto';
      video.muted = true;
      video.playsInline = true;
      video.oncanplaythrough = () => finish(true);
      video.onerror = () => finish(false);
      video.src = src;
      video.load();
    });
    requests.set(src, request);
    return request;
  };
}

// A media element can warm cross-origin CDN video without requiring CORS headers.
export const preloadPosterVideo = createPosterVideoPreloader();
