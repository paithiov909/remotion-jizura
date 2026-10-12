import {Component, useEffect, useRef, useState, type ComponentType, type ReactNode} from 'react';
import {Player, type PlayerRef} from '@remotion/player';
import {copy} from './copy.ts';
import type {Demo, Locale} from './types.ts';

type Module = {Demo: ComponentType<{fontSrc?: string}>};
const loaders = import.meta.glob<Module>('../.cache/catalog-site/demos/player--*.tsx');
const loaded = new Map<string, Module>();
export async function prepareDemo(demo: Demo) {
  const loader = loaders[`../.cache/catalog-site/demos/${demo.module}`];
  if (!loader) throw new Error(`Missing demo module: ${demo.key}`);
  loaded.set(demo.key, await loader());
}
class Boundary extends Component<{onError: () => void; children: ReactNode}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() {return {failed: true};}
  componentDidCatch() {this.props.onError();}
  render() {return this.state.failed ? null : this.props.children;}
}
function Failure({onError}: {onError: () => void}) {useEffect(onError, [onError]); return null;}
export function LivePlayer({demo, base, locale, onError, onReplay}: {demo: Demo; base: string; locale: Locale; onError: () => void; onReplay: () => void}) {
  const component = loaded.get(demo.key)?.Demo;
  if (!component) throw new Error(`Demo was not prepared: ${demo.key}`);
  return <ScenePlayer component={component} base={base} locale={locale} onError={onError} onReplay={onReplay} />;
}
export function ScenePlayer({component, base, locale, onError, onReplay}: {component: ComponentType<{fontSrc?: string}>; base: string; locale: Locale; onError: () => void; onReplay: () => void}) {
  const t = copy[locale];
  const ref = useRef<PlayerRef>(null);
  const [frame, setFrame] = useState(0), [playing, setPlaying] = useState(true);
  useEffect(() => {
    const player = ref.current!;
    const tick = (event: {detail: {frame: number}}) => setFrame(event.detail.frame);
    const play = () => setPlaying(true), pause = () => setPlaying(false);
    player.addEventListener('frameupdate', tick); player.addEventListener('play', play); player.addEventListener('pause', pause);
    return () => {player.removeEventListener('frameupdate', tick); player.removeEventListener('play', play); player.removeEventListener('pause', pause);};
  }, []);
  return <Boundary onError={onError}><div className="live-demo" data-live-demo>
    <Player ref={ref} component={component} inputProps={{fontSrc: `${base}media/NotoSansJP.ttf`}}
      durationInFrames={96} compositionWidth={640} compositionHeight={360} fps={24}
      autoPlay initiallyMuted loop errorFallback={() => <Failure onError={onError} />} style={{width: '100%'}} />
    <div className="player-controls">
      <button onClick={() => playing ? ref.current?.pause() : ref.current?.play()}>{playing ? t.pause : t.resume}</button>
      <input aria-label={t.position} type="range" min={0} max={95} value={frame}
        onChange={event => {ref.current?.pause(); ref.current?.seekTo(Number(event.target.value));}} />
      <span>{(frame / 24).toFixed(1)} / 4.0s</span>
      <button onClick={onReplay}>{t.replay}</button>
    </div>
  </div></Boundary>;
}
