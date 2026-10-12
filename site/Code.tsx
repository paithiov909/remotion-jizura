import {useMemo, useState} from 'react';
import {copy} from './copy.ts';
import {highlight} from './highlight.mjs';
import type {Locale} from './types.ts';

export function Code({code, locale}: {code: string; locale: Locale}) {
  const [message, setMessage] = useState('');
  const t = copy[locale];
  const html = useMemo(() => highlight(code), [code]);
  return <div className="code-block"><div className="code-header"><span>TSX</span><button onClick={async () => {
    try {await navigator.clipboard.writeText(code); setMessage(t.copied);} catch {setMessage(t.copyError);}
  }}>{t.copy}</button><span role="status">{message}</span></div>
    <pre tabIndex={0}><code className="language-tsx" dangerouslySetInnerHTML={{__html: html}} /></pre>
  </div>;
}
