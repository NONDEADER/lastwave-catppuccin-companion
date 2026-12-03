/* Catppuccin Companion · MIT · read-only LastWave widget API 1. */
(function () {
  'use strict';
  const root = document.getElementById('lw-widget-root');
  if (!root) return;

  // Only this static template uses HTML. All playback metadata uses textContent.
  root.innerHTML = `
    <style>
      :root { color-scheme: dark; }
      * { box-sizing: border-box; }
      html, body { margin: 0; background: transparent; }
      .companion {
        --base: #1e1e2e; --mantle: #181825; --surface: #313244;
        --outline: #6c7086; --text: #cdd6f4; --muted: #bac2de;
        --mauve: #cba6f7; --lavender: #b4befe; --green: #a6e3a1;
        display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: 8px;
        width: 100%; height: 74px; padding: 5px 8px;
        overflow: hidden; border: 1px solid var(--outline); border-radius: 0;
        background: var(--base); color: var(--text);
        font: 10px/1.2 "JetBrains Mono", "Cascadia Code", Consolas, "Liberation Mono", monospace;
        font-variant-numeric: tabular-nums;
      }
      .pet { position: relative; display: grid; place-items: center; background: var(--mantle); }
      .pet svg { width: 38px; height: 48px; overflow: visible; shape-rendering: crispEdges; }
      .fur { fill: var(--mauve); } .ink { fill: var(--mantle); }
      .blush { fill: #f5c2e7; } .paw { fill: var(--lavender); }
      .eyes-rest, .sleep { display: none; }
      .note { fill: var(--green); opacity: 0; }
      .info { min-width: 0; display: grid; grid-template-rows: 10px 14px 11px 12px 11px; }
      .heading { display: flex; align-items: center; justify-content: space-between; gap: 4px; font-size: 8px; }
      .brand { color: var(--lavender); letter-spacing: .7px; }
      .state { color: var(--green); text-transform: uppercase; font-size: 8px; }
      .title, .artist, .log { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .title { align-self: center; font-size: 11px; font-weight: 700; }
      .artist { color: var(--muted); font-size: 9px; }
      .progress { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
      .bar { white-space: pre; font-size: 9px; letter-spacing: 0; color: var(--green); }
      .time { white-space: nowrap; font-size: 8px; color: var(--muted); }
      .log { align-self: end; font-size: 8px; color: var(--muted); }
      .prompt { color: var(--mauve); }
      [data-state="playing"] .cat { transform-origin: 12px 24px; animation: dance 800ms steps(2, end) infinite; }
      [data-state="playing"] .note { opacity: 1; animation: notes 1600ms steps(2, end) infinite; }
      [data-state="paused"] .state { color: #f9e2af; }
      [data-state="idle"] .state { color: var(--muted); }
      [data-state="paused"] .eyes-open, [data-state="idle"] .eyes-open { display: none; }
      [data-state="paused"] .eyes-rest, [data-state="idle"] .eyes-rest { display: block; }
      [data-state="idle"] .sleep { display: block; }
      [data-state="idle"] .cat { transform: translateY(2px); }
      .sleep { fill: var(--lavender); font: 5px monospace; }
      @keyframes dance { 0%, 100% { transform: translate(-1px, 0); } 50% { transform: translate(1px, -2px); } }
      @keyframes notes { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2px); } }
      @media (prefers-reduced-motion: reduce) { .companion .cat, .companion .note { animation: none; } }
      @media (max-width: 239px) {
        .companion { grid-template-columns: 32px minmax(0, 1fr); padding-inline: 5px; gap: 5px; }
        .pet svg { width: 30px; } .brand { letter-spacing: 0; font-size: 7px; }
        .bar { font-size: 8px; } .time { font-size: 7px; }
      }
    </style>
    <section class="companion" data-state="idle" role="group" aria-label="Catppuccin music companion">
      <div class="pet" aria-hidden="true">
        <svg viewBox="0 0 24 30" xmlns="http://www.w3.org/2000/svg">
          <g class="cat">
            <path class="fur" d="M4 4h3v2h2v1h6V6h2V4h3v13h-2v2h1v4h-2v2H7v-2H5v-4h1v-2H4z"/>
            <path class="blush" d="M5 6h1v3H5zm13 0h1v3h-1zM5 14h2v1H5zm12 0h2v1h-2z"/>
            <path class="ink eyes-open" d="M7 11h2v3H7zm8 0h2v3h-2z"/>
            <path class="ink eyes-rest" d="M6 12h4v1H6zm8 0h4v1h-4z"/>
            <path class="ink" d="M11 14h2v1h-2zm-1 2h1v1h-1zm3 0h1v1h-1z"/>
            <path class="paw" d="M7 23h4v2H7zm6 0h4v2h-4zM3 19h2v3H3zm-1-2h2v3H2z"/>
          </g>
          <path class="note" d="M1 5h3v1H2v4H0V8h1zm20 4h3v1h-2v4h-2v-2h1z"/>
          <text class="sleep" x="17" y="4">zZ</text>
        </svg>
      </div>
      <div class="info">
        <div class="heading"><span class="brand">CATPPUCCIN</span><span class="state">IDLE</span></div>
        <div class="title" aria-live="polite" aria-atomic="true">Waiting for music…</div>
        <div class="artist">Your little listening companion</div>
        <div class="progress" role="progressbar" aria-label="Track progress" aria-valuemin="0" aria-valuemax="100">
          <span class="bar" aria-hidden="true">[░░░░░░░░░░░░]</span><span class="time" aria-hidden="true">0:00 / --:--</span>
        </div>
        <div class="log"><span class="prompt" aria-hidden="true">&gt; </span><span class="message">waiting for music…</span></div>
      </div>
    </section>`;

  const find = selector => root.querySelector(selector);
  const card = find('.companion');
  const title = find('.title');
  const artist = find('.artist');
  const status = find('.state');
  const progress = find('.progress');
  const bar = find('.bar');
  const time = find('.time');
  const message = find('.message');
  const api = window.LastWave;
  let lastKey = null;
  let lastState = 'idle';

  function text(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }
  function positive(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : 0;
  }
  function clock(ms) {
    const seconds = Math.floor(ms / 1000);
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }
  function render(snapshot) {
    const track = snapshot.currentTrack;
    const state = !track ? 'idle' : snapshot.isPlaying ? 'playing' : 'paused';
    const name = track ? String(track.title || 'Untitled track') : 'Waiting for music…';
    const performer = track ? String(track.artist || 'Unknown artist') : 'Your little listening companion';
    const key = track ? (track.id == null ? name + '\n' + performer : String(track.id)) : null;
    const duration = track ? positive(snapshot.durationMs) || positive(track.durationSec) * 1000 : 0;
    const position = track ? Math.min(positive(snapshot.positionMs), duration || Infinity) : 0;
    const ratio = duration ? position / duration : 0;
    const blocks = Math.floor(ratio * 12);

    card.dataset.state = state;
    text(status, state.toUpperCase());
    text(title, name);
    title.title = name;
    text(artist, performer);
    artist.title = performer;
    text(bar, '[' + '█'.repeat(blocks) + '░'.repeat(12 - blocks) + ']');
    text(time, clock(position) + ' / ' + (duration ? clock(duration) : '--:--'));
    if (duration) progress.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    else progress.removeAttribute('aria-valuenow');
    progress.setAttribute('aria-valuetext', duration ? clock(position) + ' of ' + clock(duration) : clock(position) + ' elapsed; duration unknown');

    if (key !== lastKey || state !== lastState) {
      const event = state === 'idle' ? 'waiting for music…'
        : state === 'paused' ? 'paused: ' + name
          : key !== lastKey ? 'now playing: ' + name : 'resumed: ' + name;
      text(message, event);
      message.title = event;
    }
    lastKey = key;
    lastState = state;
  }

  render(api || { currentTrack: null });
  if (api && typeof api.on === 'function') {
    // Widgets expose trackChange and progress; progress also carries play/pause.
    const offTrack = api.on('trackChange', render);
    const offProgress = api.on('progress', render);
    window.addEventListener('pagehide', function () {
      if (typeof offTrack === 'function') offTrack();
      if (typeof offProgress === 'function') offProgress();
    }, { once: true });
  }
})();
