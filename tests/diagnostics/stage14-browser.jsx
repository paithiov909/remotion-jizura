import React, {createRef} from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {Player} from '@remotion/player';
import {Stage14Diagnostic} from './Stage14Diagnostic.tsx';
import {diagnosticInputs} from './stage14-inputs.tsx';

const host = document.createElement('div'); document.body.append(host);
const root = createRoot(host), ref = createRef();
const raf = () => new Promise(resolve => requestAnimationFrame(resolve));
window.diagnosticMount = async (candidate, width, height) => {
  flushSync(() => root.render(null));
  let inspection;
  const start = performance.now();
  flushSync(() => root.render(<Player ref={ref} component={Stage14Diagnostic}
    inputProps={{candidate, fontSrc: '/NotoSansJP.ttf', onInspect: value => inspection = value}}
    durationInFrames={288} compositionWidth={width} compositionHeight={height} fps={24} style={{width}} />));
  for (let i = 0; !inspection || !host.querySelector('[data-jizura-ready="true"]'); i++) {
    if (i >= 1000) throw new Error('Diagnostic font/measurement timeout');
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  window.diagnosticSeek = async frame => {
    const t = performance.now(); flushSync(() => ref.current.seekTo(frame));
    for (let i = 0; i < 4; i++) await raf();
    const rect = host.querySelector('[data-stage14-diagnostic]').getBoundingClientRect();
    return {seekFourRAFMs: performance.now() - t, inspection,
      clip: {x: rect.x, y: rect.y, width: rect.width, height: rect.height, scale: 1}};
  };
  return {input: diagnosticInputs[candidate], mountReadyMs: performance.now() - start, browser: navigator.userAgent};
};
