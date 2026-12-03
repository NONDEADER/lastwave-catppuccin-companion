// Development-only reproduction of LastWave's sandbox playback bridge.
// The installed widget needs only manifest.json and widget.js.
export const bridge = `
(() => {
  let state = { currentTrack: null, isPlaying: false, positionMs: 0, durationMs: 0 };
  const listeners = { trackChange: new Set(), progress: new Set() };
  let lastId = null;
  Object.defineProperty(window, 'LastWave', { value: Object.freeze({
    get currentTrack() { return state.currentTrack; },
    get isPlaying() { return state.isPlaying; },
    get positionMs() { return state.positionMs; },
    get durationMs() { return state.durationMs; },
    on(event, fn) { listeners[event]?.add(fn); return () => listeners[event]?.delete(fn); },
    off(event, fn) { listeners[event]?.delete(fn); }
  }) });
  window.addEventListener('message', event => {
    if (event.source !== parent || event.data?.type !== 'lw:snapshot' || !event.data.payload) return;
    const p = event.data.payload;
    state = { currentTrack: p.currentTrack, isPlaying: Boolean(p.isPlaying), positionMs: Number(p.positionMs) || 0, durationMs: Number(p.durationMs) || 0 };
    const id = state.currentTrack ? state.currentTrack.id : null;
    if (id !== lastId) { lastId = id; listeners.trackChange.forEach(fn => fn(state)); }
    listeners.progress.forEach(fn => fn(state));
  });
})();`;

export function documentFor(code, extra = '') {
  const script = value => '<script>' + value.replace(/<\/script/gi, '<\\/script') + '</script>';
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;overflow:hidden"><div id="lw-widget-root"></div>' + script(bridge) + script(code) + script(extra) + '</body></html>';
}

export const track = { id: 'velvet', title: 'Velvet Terminal', artist: 'Mauve Ensemble', durationSec: 219 };
export const snapshot = (isPlaying, currentTrack = track, positionMs = 102000, durationMs = 219000) => ({ currentTrack, isPlaying, positionMs, durationMs });
