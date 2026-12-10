import test from 'node:test';
import assert from 'node:assert/strict';
import { posterMedia, createPosterVideoPreloader } from './posterMedia.js';

test('all five posters use CDN MP4 videos and matching static covers', () => {
  assert.equal(Object.keys(posterMedia).length, 5);
  for (const [name, media] of Object.entries(posterMedia)) {
    assert.equal(media.src, `https://hardhardfish.dpdns.org/${name}.mp4`);
    assert.equal(media.poster, `https://hardhardfish.dpdns.org/${name}-cover.webp`);
  }
});

function mockVideos() {
  const videos = [];
  return {
    videos,
    createVideo() {
      const video = { removeAttribute(name) { delete this[name]; }, load() {} };
      videos.push(video);
      return video;
    },
  };
}

test('CDN video warming uses media buffering, deduplicates requests and releases elements', async () => {
  const mock = mockVideos();
  const preload = createPosterVideoPreloader(mock);
  const first = preload('https://cdn.example/loop.mp4');
  assert.equal(preload('https://cdn.example/loop.mp4'), first);
  assert.equal(mock.videos.length, 1);
  assert.equal(mock.videos[0].preload, 'auto');
  assert.equal(mock.videos[0].muted, true);
  mock.videos[0].oncanplaythrough();
  assert.equal(await first, true);
  assert.equal(mock.videos[0].src, undefined);
  assert.equal(mock.videos[0].oncanplaythrough, null);
  await preload('https://cdn.example/loop.mp4');
  assert.equal(mock.videos.length, 1);
});

test('failed CDN media warming can retry and stalled media releases the next batch', async () => {
  const mock = mockVideos();
  const preload = createPosterVideoPreloader({ ...mock, timeout: 15 });
  const failed = preload('missing.mp4');
  mock.videos[0].onerror();
  assert.equal(await failed, false);
  const retried = preload('missing.mp4');
  assert.equal(mock.videos.length, 2);
  assert.equal(await retried, false);
  assert.equal(mock.videos[1].src, undefined);
});
