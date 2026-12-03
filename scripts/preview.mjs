import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { documentFor, track, snapshot } from './host.mjs';
import { testPage } from './scenarios.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

export function previewPage(code) {
  const frame = (id, state) => `<section class="sample"><h2>${id}</h2><iframe id="${id}" title="${id} Catppuccin Companion" sandbox="allow-scripts" srcdoc="${escape(documentFor(code))}" onload='this.contentWindow.postMessage(${JSON.stringify({ type: 'lw:snapshot', payload: state })}, "*")'></iframe></section>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Catppuccin Companion preview</title><style>
    *{box-sizing:border-box}body{margin:0;background:#11111b;color:#cdd6f4;font:14px/1.6 "JetBrains Mono",Consolas,monospace;padding:64px 7vw}main{max-width:1100px;margin:auto}.eyebrow{color:#a6e3a1;font-size:12px;letter-spacing:2px}h1{font-size:clamp(28px,4vw,48px);line-height:1.2;letter-spacing:-2px;margin:22px 0;color:#cdd6f4}h1 span{color:#cba6f7}.intro{color:#bac2de;max-width:650px}.samples{display:flex;flex-wrap:wrap;gap:28px;margin:44px 0 32px}.sample{padding:16px;background:#181825;border:1px solid #45475a}h2{font-size:10px;color:#b4befe;text-transform:uppercase;letter-spacing:2px;margin:0 0 14px}iframe{display:block;width:280px;height:74px;border:0}button{border:1px solid #6c7086;background:#1e1e2e;color:#cdd6f4;padding:9px 14px;font:inherit;font-size:11px;cursor:pointer}button:hover,button:focus-visible{border-color:#b4befe;color:#b4befe}button:focus-visible{outline:2px solid #b4befe;outline-offset:2px}.controls{display:flex;flex-wrap:wrap;gap:8px}.foot{margin-top:35px;color:#a6adc8;font-size:11px}@media(max-width:600px){body{padding:24px 12px}.samples{gap:16px}.sample{padding:10px}}
    </style></head><body><main><div class="eyebrow">CATPPUCCIN COMPANION / MOCHA</div><h1>A little company.<br><span>A lot of good music.</span></h1><p class="intro">A pixel cat, a terminal progress bar, and a quiet place for whatever comes next.</p><div class="samples">${frame('playing', snapshot(true))}${frame('paused', snapshot(false))}${frame('idle', snapshot(false, null, 0, 0))}</div><div class="controls"><button data-action="play">Play</button><button data-action="pause">Pause</button><button data-action="next">Next track</button><button data-action="seek">Seek back</button><button data-action="clear">Clear queue</button></div><p class="foot">Interactive component preview · fictional tracks · cards shown at their native 280 × 74 size.<br>Controls update the first card. No audio or account connection.</p></main><script>
    const frame=document.getElementById('playing');
    let state=${JSON.stringify(snapshot(true))};
    document.querySelector('.controls').addEventListener('click',event=>{
      const action=event.target.dataset.action;if(!action)return;
      if(action==='clear')state={currentTrack:null,isPlaying:false,positionMs:0,durationMs:0};
      else if(action==='next')state={currentTrack:{id:'lavender',title:'Lavender Fields',artist:'Soft Circuit',durationSec:240},isPlaying:true,positionMs:0,durationMs:240000};
      else if(action==='seek')state.positionMs=0;
      else {if(!state.currentTrack)state=${JSON.stringify(snapshot(false, track, 0))};state.isPlaying=action==='play';}
      frame.contentWindow.postMessage({type:'lw:snapshot',payload:state},'*');
    });
    </script></body></html>`;
}

export function createPreviewServer() {
  return createServer((req, res) => {
    if (req.url === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const code = readFileSync(resolve(root, 'widget.js'), 'utf8');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(req.url === '/test' ? testPage(code) : previewPage(code));
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createPreviewServer();
  server.listen(Number(process.env.PORT || 5193), '127.0.0.1', () => console.log(`Preview: http://127.0.0.1:${server.address().port} · Ctrl+C to stop`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close());
}
