import {useState, type ComponentType} from 'react';
import {copy} from './copy.ts';
import type {Demo, Locale} from './types.ts';

type LiveProps = {demo: Demo; base: string; locale: Locale; onError: () => void; onReplay: () => void};
export function Preview({demo, locale, base}: {demo: Demo; locale: Locale; base: string}) {
  const [phase, setPhase] = useState<'poster' | 'loading' | 'ready' | 'error'>('poster');
  const [Live, setLive] = useState<ComponentType<LiveProps> | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [reloadRequired, setReloadRequired] = useState(false);
  const t = copy[locale];
  async function activate() {
    if (reloadRequired) {window.location.reload(); return;}
    setPhase('loading'); setAttempt(a => a + 1);
    try {
      if (demo.mode === 'player') {
        const module = await import('./player.tsx');
        await module.prepareDemo(demo);
        setLive(() => module.LivePlayer);
      }
      setPhase('ready');
    } catch {setReloadRequired(true); setPhase('error');}
  }
  return <div className="preview" data-preview-mode={demo.mode}>
    <div className="preview-stage">
      <img className="poster" src={base + demo.poster} width={640} height={360} alt={`${demo.name[locale]} — ${t.poster}`} />
      {phase === 'ready' && demo.mode === 'player' && Live && <Live key={attempt} demo={demo} base={base} locale={locale}
        onError={() => setPhase('error')} onReplay={() => setAttempt(a => a + 1)} />}
      {phase === 'ready' && demo.mode === 'video' && <video key={attempt} className="live-demo" data-live-demo controls autoPlay muted playsInline loop
        src={base + demo.movie} poster={base + demo.poster} aria-label={demo.name[locale]} onError={() => setPhase('error')} />}
      {phase !== 'ready' && <div className="preview-overlay">
        {phase === 'loading' ? <p role="status">{t.loading}</p> : <>
          {phase === 'error' && <p role="alert">{t.error}</p>}
          <button className="play-button" onClick={activate}><span aria-hidden="true">▶</span> {phase === 'error' ? reloadRequired ? t.reload : t.retry : t.play}</button>
        </>}
      </div>}
    </div>
    <p className="preview-caption"><span>{demo.mode === 'player' ? t.player : t.video}</span><span>{t.fixed}</span></p>
  </div>;
}
