import {config, text, sceneSeed, font} from './manifest.mjs';

// These declarations generate BOTH executable demos and their displayed source.
export function demoSource(demo, customSource = '') {
  const custom = demo.id.startsWith('example.');
  const factory = demo.id.replace('example.', '');
  const image = demo.mode === 'video';
  const layoutParams = {sx: 1, track: 0.08, ox: 0, oy: 0, sub: false, under: false, accent: false};
  const imports = new Set(['JizuraScene', 'JizuraCut', 'center']);
  if (!image && !custom) imports.add(factory);
  if (demo.id === 'io.jizura.sliceGlitch') imports.add('sliceGlitch');
  const definition = custom ? customSource.match(new RegExp(`export const ${factory} = [\\s\\S]*?(?=\\nexport const |$)`))?.[0].trim() : '';
  if (custom && !definition) throw new Error(`Missing caller definition: ${factory}`);
  if (custom) imports.add(demo.group === 'layout' ? 'defineLayoutEffect' : demo.group === 'hold' ? 'defineMotionEffect' : 'defineDecorEffect');
  const call = `${factory}({seed: 1234, params: ${JSON.stringify(demo.params)}})`;
  const lines = [
    `import {${[...imports].join(', ')}} from 'remotion-jizura';`,
    `import {staticFile${image ? ', HtmlInCanvas, useCurrentFrame' : ''}} from 'remotion';`,
    ...(demo.id === 'dev.remotion.effects.blur' ? ["import {blur} from '@remotion/effects/blur';"] : []),
    ...(custom ? ['', definition] : []),
    '',
    `// Composition / Player: ${config.width} × ${config.height}, ${config.fps} fps, ${config.durationInFrames} frames.`,
    `export const Demo = ({fontSrc = staticFile('${font.file}')}: {fontSrc?: string}) => {`,
    ...(image ? ['  const frame = useCurrentFrame();'] : []),
    '  const scene = (',
    `    <JizuraScene durationInFrames={96} seed={${sceneSeed}} background="#172c36"`,
    '      font={{family: \'Noto Sans JP\', weight: 700, src: fontSrc}}',
    '      style={{fontSize: 54, palette: {fg: \'#F7F8F2\', accent: \'#A4E0CF\', accent2: \'#F2BF83\'}, emphasisColor: \'#F2BF83\'}}>',
    `      <JizuraCut text=${JSON.stringify(text)} seed={1234} from={0} durationInFrames={96}`,
    `        enterDurationInFrames={${demo.group === 'enter' ? 24 : 0}} exitDurationInFrames={${demo.group === 'exit' ? 24 : 0}}`,
    `        layout={${demo.group === 'layout' ? call : `center({seed: 1234, params: ${JSON.stringify(layoutParams)}})`}}`,
    `        enter={${demo.group === 'enter' ? call : 'null'}} hold={${demo.group === 'hold' ? call : 'null'}}`,
    `        exit={${demo.group === 'exit' ? call : 'null'}} decor={${demo.group === 'decor' ? `[${call}]` : '[]'}} />`,
    '    </JizuraScene>',
    '  );',
  ];
  if (image) {
    const effect = demo.id === 'io.jizura.sliceGlitch'
      ? `sliceGlitch({...${JSON.stringify(demo.params)}, frame, fps: 24})`
      : 'blur({radius: 6 - 6 * Math.cos(frame / 96 * Math.PI * 2)})';
    lines.push(`  return <HtmlInCanvas width={640} height={360} pixelDensity={1} effects={[${effect}]}>{scene}</HtmlInCanvas>;`);
  } else lines.push('  return scene;');
  lines.push('};', '');
  return lines.join('\n');
}
