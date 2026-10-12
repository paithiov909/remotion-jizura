import {useState, type ComponentType} from 'react';
import code from './HomeScene.tsx?raw';
import {Code} from './Code.tsx';
import {copy} from './copy.ts';
import type {Locale} from './types.ts';

type LiveProps = {base: string; locale: Locale; onError: () => void; onReplay: () => void};
export function HomeExample({base, locale}: {base: string; locale: Locale}) {
  const t = copy[locale];
  const [Live, setLive] = useState<ComponentType<LiveProps> | null>(null);
  const [phase, setPhase] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [attempt, setAttempt] = useState(0);
  const [reloadRequired, setReloadRequired] = useState(false);
  async function activate() {
    if (reloadRequired) {window.location.reload(); return;}
    setPhase('loading');
    try {
      const {HomePlayer} = await import('./home-player.tsx');
      setLive(() => HomePlayer); setAttempt(a => a + 1); setPhase('ready');
    } catch {setReloadRequired(true); setPhase('error');}
  }
  return <div className="home-example">
    <Code code={code} locale={locale} />
    <div className="preview" data-preview-mode="player">
      <div className="preview-stage">
        <div className="scene-placeholder" aria-hidden="true"><code>JizuraScene</code><span>2 × JizuraCut</span></div>
        {phase === 'ready' && Live && <Live key={attempt} base={base} locale={locale}
          onError={() => setPhase('error')} onReplay={() => setAttempt(a => a + 1)} />}
        {phase !== 'ready' && <div className="preview-overlay">
          {phase === 'loading' ? <p role="status">{t.loading}</p> : <>
            {phase === 'error' && <p role="alert">{t.error}</p>}
            <button className="play-button" onClick={activate}><span aria-hidden="true">▶</span> {phase === 'error' ? reloadRequired ? t.reload : t.retry : t.play}</button>
          </>}
        </div>}
      </div>
      <p className="preview-caption"><span>{t.player}</span><span>{t.fixed}</span></p>
    </div>
  </div>;
}
