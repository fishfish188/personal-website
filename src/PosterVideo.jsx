import React, { useEffect, useRef, useState } from 'react';

export default function PosterVideo({ name, media, left, top }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setActive(true);
      setVisible(entry.isIntersecting);
    }, { root: containerRef.current.closest('.brand-page-scroll'), rootMargin: '200px' });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const update = () => {
      if (active && visible && !document.hidden) video.play()?.catch(() => {});
      else video.pause();
    };
    update();
    document.addEventListener('visibilitychange', update);
    return () => {
      document.removeEventListener('visibilitychange', update);
      video.pause();
    };
  }, [active, visible]);

  return (
    <div ref={containerRef} className="brand-layer poster-video" data-layer={name} style={{ left, top, width: 235, height: 313 }}>
      <img src={media.poster} alt={name} draggable="false" decoding="async" />
      <video ref={videoRef} src={active ? media.src : undefined} poster={media.poster} muted loop playsInline preload="auto" aria-label={name}
        style={{ opacity: playing ? 1 : 0 }} onPlaying={() => setPlaying(true)} onError={() => setPlaying(false)} />
    </div>
  );
}
