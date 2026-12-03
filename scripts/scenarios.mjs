import { documentFor, track, snapshot } from './host.mjs';

export function testPage(code) {
  const inspector = `
    window.addEventListener('message', async event => {
      if(event.source!==parent || event.data?.type!=='companion:inspect')return;
      // Flush layout directly; headless browsers can throttle iframe animation frames.
      document.documentElement.getBoundingClientRect();
      const $=s=>document.querySelector(s);
      const progress=$('.progress');
      const info={
        state:$('.companion').dataset.state,title:$('.title').textContent,artist:$('.artist').textContent,
        message:$('.message').textContent,bar:$('.bar').textContent,time:$('.time').textContent,
        value:progress.getAttribute('aria-valuenow'),valueText:progress.getAttribute('aria-valuetext'),
        width:innerWidth,height:$('.companion').getBoundingClientRect().height,
        overflow:document.documentElement.scrollWidth>innerWidth || $('.companion').scrollWidth>$('.companion').clientWidth,
        catAnimation:getComputedStyle($('.cat')).animationName,
        reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
        injected:!!document.querySelector('img,iframe,script[src]')
      };
      parent.postMessage({type:'companion:result',info},'*');
    });`;
  const cases = [
    { name: 'idle initialization', expect: { state: 'idle', title: 'Waiting for music…', value: null } },
    { name: 'playing track', state: snapshot(true), expect: { state: 'playing', title: track.title, artist: track.artist, time: '1:42 / 3:39', value: '47', message: 'now playing: ' + track.title } },
    { name: 'pause without track change', state: snapshot(false), expect: { state: 'paused', message: 'paused: ' + track.title } },
    { name: 'resume', state: snapshot(true), expect: { state: 'playing', message: 'resumed: ' + track.title } },
    { name: 'seek backward', state: snapshot(true, track, 0), expect: { bar: '[░░░░░░░░░░░░]', time: '0:00 / 3:39', value: '0' } },
    { name: 'duration overrun clamps', state: snapshot(true, track, 999999), expect: { bar: '[████████████]', time: '3:39 / 3:39', value: '100' } },
    { name: 'negative position clamps', state: snapshot(true, track, -999), expect: { value: '0' } },
    { name: 'track duration fallback', state: snapshot(true, track, 60000, 0), expect: { time: '1:00 / 3:39', value: '27' } },
    { name: 'unknown duration', state: snapshot(true, { id: 'live', title: 'Live radio', artist: '' }, 60000, 0), expect: { time: '1:00 / --:--', value: null, artist: 'Unknown artist' } },
    { name: 'literal metadata', state: snapshot(true, { id: 'literal', title: '<img src=x onerror=alert(1)>', artist: '<b>artist</b>' }), expect: { title: '<img src=x onerror=alert(1)>', artist: '<b>artist</b>', injected: false } },
    { name: 'updated metadata on same id', state: snapshot(true, { ...track, title: 'Updated title' }), expect: { title: 'Updated title' } },
    { name: 'long metadata at 200px', width: 200, state: snapshot(false, { id: 'long', title: 'A very long track title '.repeat(20), artist: 'An artist with an exceptionally long name '.repeat(20) }), expect: { state: 'paused', width: 200 } },
    { name: 'wide host', width: 420, state: snapshot(true), expect: { state: 'playing', width: 420 } },
    { name: 'cleared queue', width: 280, state: snapshot(false, null, 0, 0), expect: { state: 'idle', title: 'Waiting for music…', message: 'waiting for music…', time: '0:00 / --:--' } }
  ];
  const escaped = documentFor(code, inspector).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  return `<!doctype html><html><head><meta charset="utf-8"><title>Companion checks</title></head><body><pre id="results">RUNNING</pre><iframe title="Sandbox test" sandbox="allow-scripts" style="width:280px;height:74px;border:0" srcdoc="${escaped}"></iframe><script>
    const cases=${JSON.stringify(cases)};
    const frame=document.querySelector('iframe');
    let index=0;const results=[];
    function next(){
      const test=cases[index];
      if(!test){document.getElementById('results').textContent=JSON.stringify({passed:results.filter(r=>r.passed).length,total:results.length,results});return;}
      frame.style.width=(test.width||280)+'px';
      frame.getBoundingClientRect();
      if(test.state)frame.contentWindow.postMessage({type:'lw:snapshot',payload:test.state},'*');
      frame.contentWindow.postMessage({type:'companion:inspect'},'*');
    }
    window.addEventListener('message',event=>{
      if(event.source!==frame.contentWindow || event.data?.type!=='companion:result')return;
      const test=cases[index],info=event.data.info,errors=[];
      for(const [key,value] of Object.entries(test.expect))if(info[key]!==value)errors.push(key+': '+JSON.stringify(info[key])+' expected '+JSON.stringify(value));
      if(info.height!==74 || info.overflow)errors.push('Widget does not fit host');
      const animation=info.state==='playing'&&!info.reduced?'dance':'none';
      if(info.catAnimation!==animation)errors.push('Unexpected cat animation: '+info.catAnimation);
      results.push({name:test.name,passed:!errors.length,errors});index++;next();
    });
    frame.onload=next;
    </script></body></html>`;
}
