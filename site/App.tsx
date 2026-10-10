import {useEffect, useState} from 'react';
import {groups, groupNames, origins, parameterDescriptionsEn} from './manifest.mjs';
import {search, pageNumber} from './search.mjs';
import {copy, originLabels} from './copy.ts';
import {Preview} from './Preview.tsx';
import type {Demo, Locale, Route, SiteData} from './types.ts';

const repo = 'https://github.com/paithiov909/remotion-jizura';
const category = (locale: Locale, group: string) => (groupNames[locale] as Record<string, string>)[group];
const queryFromLocation = () => new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
function Card({demo, locale, base}: {demo: Demo; locale: Locale; base: string}) {
  return <a className="motion-card" href={`${base}${locale}/catalog/${demo.key}/`}>
    <div className="card-art"><img loading="lazy" src={base + demo.poster} width={640} height={360} alt="" /></div>
    <div className="card-content"><p className="small-label">{category(locale, demo.group)} <span aria-hidden="true">↗</span></p>
      <h3>{demo.name[locale]}</h3><p>{demo.description[locale]}</p>
      <span className="origin-label">{originLabels[locale][demo.metadata.origin]}</span>
    </div>
  </a>;
}
function Categories({locale, base}: {locale: Locale; base: string}) {
  return <div className="categories">{groups.map((group, index) => <a key={group} href={`${base}${locale}/catalog/${group}/`}>
    <span className="category-number">0{index + 1}</span><span>{category(locale, group)}</span><span className="category-id">{group} ↗</span>
  </a>)}</div>;
}
function Code({code, locale}: {code: string; locale: Locale}) {
  const [message, setMessage] = useState('');
  const t = copy[locale];
  return <div className="code-block"><div className="code-header"><span>TSX</span><button onClick={async () => {
    try {await navigator.clipboard.writeText(code); setMessage(t.copied);} catch {setMessage(t.copyError);}
  }}>{t.copy}</button><span role="status">{message}</span></div><pre tabIndex={0}><code>{code}</code></pre></div>;
}
function Catalog({data, route, base, onQueryChange}: {data: SiteData; route: Route; base: string; onQueryChange: (query: string) => void}) {
  const locale = route.locale, t = copy[locale];
  const [query, setQuery] = useState(queryFromLocation);
  useEffect(() => {const update = () => setQuery(queryFromLocation()); window.addEventListener('popstate', update); return () => window.removeEventListener('popstate', update);}, []);
  const filters = {q: query.get('q') ?? '', group: route.group ?? query.get('group') ?? '', origin: query.get('origin') ?? ''};
  const results: Demo[] = search(data.demos, filters);
  const page = pageNumber(query.get('page'), results.length);
  function update(key: string, value: string) {
    const next = new URLSearchParams(query); next.delete('page');
    if (value) next.set(key, value); else next.delete(key);
    const suffix = next.toString(); window.history.replaceState(null, '', window.location.pathname + (suffix ? `?${suffix}` : ''));
    onQueryChange(window.location.search);
    setQuery(next);
  }
  function pagination(number: number) {const next = new URLSearchParams(query); next.set('page', String(number)); return `?${next}`;}
  return <>
    <section className="page-heading"><p className="eyebrow">MOTION CATALOG</p><h1>{route.group ? category(locale, route.group) : t.catalog}</h1><p>{t.catalogIntro}</p></section>
    {!route.group && <Categories locale={locale} base={base} />}
    <form className="filters" role="search" onSubmit={event => {event.preventDefault(); update('q', filters.q);}}>
      <label className="search-field">{t.search}<input type="search" name="q" value={filters.q} onChange={event => update('q', event.target.value)} /></label>
      {!route.group && <label>{t.group}<select name="group" value={filters.group} onChange={event => update('group', event.target.value)}>
        <option value="">{t.all}</option>{groups.map(group => <option key={group} value={group}>{category(locale, group)}</option>)}</select></label>}
      <label>{t.origin}<select name="origin" value={filters.origin} onChange={event => update('origin', event.target.value)}>
        <option value="">{t.all}</option>{origins.map(origin => <option key={origin} value={origin}>{originLabels[locale][origin as Demo['metadata']['origin']]}</option>)}</select></label>
      <button type="submit">{t.searchButton}</button><a className="reset-link" href={`${base}${route.path}`}>{t.reset}</a>
    </form>
    <p className="result-count" role="status">{results.length} {t.count}</p>
    {results.length ? <div className="motion-grid">{results.slice((page - 1) * 12, page * 12).map(demo => <Card key={demo.key} demo={demo} locale={locale} base={base} />)}</div> : <p className="empty-results">{t.none}</p>}
    {results.length > 12 && <nav className="pagination" aria-label={locale === 'ja' ? '検索結果のページ' : 'Result pages'}>
      {page > 1 && <a href={pagination(page - 1)}>{t.previous}</a>}<span>{page} / {Math.ceil(results.length / 12)}</span>{page * 12 < results.length && <a href={pagination(page + 1)}>{t.next}</a>}
    </nav>}
  </>;
}
function Detail({demo, locale, base, revision}: {demo: Demo; locale: Locale; base: string; revision: string}) {
  const t = copy[locale];
  const conditions = locale === 'ja' ? demo.metadata.conditions : demo.group === 'image'
    ? ['Remotion CanvasImage or HtmlInCanvas.', ...(demo.metadata.backend === 'webgl2' ? ['WebGL2.'] : []), 'HtmlInCanvas requires compatible Chrome with the experimental HTML-in-Canvas flag. These requirements apply to your implementation, not to playing this video.']
    : [...(demo.metadata.origin === 'caller-example' ? ['Define the factory in your application.'] : []), 'A Cut inside JizuraScene.', 'A loaded matching font and Canvas 2D.'];
  return <>
    <a className="back-link" href={`${base}${locale}/catalog/${demo.group}/`}>← {t.back}</a>
    <section className="page-heading detail-heading"><p className="eyebrow">{category(locale, demo.group)} / {demo.id}</p><h1>{demo.name[locale]}</h1><p>{demo.description[locale]}</p>
      <p className="detail-badges"><span>{originLabels[locale][demo.metadata.origin]}</span><span>{t.single}</span></p>
    </section>
    <Preview demo={demo} locale={locale} base={base} />
    <div className="detail-columns"><section><h2>{t.conditions}</h2><ul>{conditions.map(condition => <li key={condition}>{condition}</li>)}</ul>
      <h2>{t.constraints}</h2><ul>{(locale === 'ja' ? demo.metadata.constraints : [demo.notesEn]).map(note => <li key={note}>{note}</li>)}</ul>
      <p className="backend-label">backend: {demo.metadata.backend} · autoSelect: {String(demo.metadata.autoSelect)}</p>
    </section><section><h2>{t.input}</h2><pre className="input-values">{JSON.stringify(demo.input, null, 2)}</pre></section></div>
    <section className="detail-section"><h2>{t.code}</h2><Code code={demo.code} locale={locale} /></section>
    <section className="detail-section"><h2>{t.params}</h2>{Object.keys(demo.metadata.parameters).length ? <div className="table-scroll"><table>
      <thead><tr><th>{t.parameter}</th><th>{t.range}</th><th>{t.default}</th><th>{t.usage}</th></tr></thead>
      <tbody>{Object.entries(demo.metadata.parameters).map(([key, value]) => <tr key={key}>
        <td><code>{key}</code><p>{locale === 'ja' ? value.description : (parameterDescriptionsEn as Record<string, string>)[key]}</p></td>
        <td>{value.type}{value.type === 'number' ? ` · ${value.min} ${value.exclusiveMax ? '≤ x <' : '–'} ${value.max}${value.bounds === 'editor' ? ` (${t.editor})` : ''}` : value.type === 'enum' ? ` · ${value.values.join(' / ')}` : ''}{value.required ? ` · ${t.required}` : ''}</td>
        <td>{value.default.kind === 'seeded' ? t.seeded : String(value.default.value)}</td><td>{value.usage === 'ignored' ? t.ignored : t.effective}</td>
      </tr>)}</tbody></table></div> : <p>{t.noParams}</p>}</section>
    <section className="detail-section"><h2>{t.source}</h2><ul>{demo.metadata.provenance.sources.map(source => <li key={source}><a href={source.startsWith('https://') ? source : `${repo}/blob/${revision}/${source}`}>{source}</a></li>)}</ul>
      <h2>{t.rights}</h2><p>{demo.rights[locale]}</p><p><a href={`${repo}/blob/main/LICENSE`}>MIT</a> · <a href={`${base}media/OFL.txt`}>Noto Sans JP / OFL</a> · <a href={`${repo}/blob/main/THIRD_PARTY_NOTICES.md`}>Third-party notices</a></p>
    </section>
  </>;
}
export function App({data, route, base}: {data: SiteData; route: Route; base: string}) {
  const locale = route.locale, t = copy[locale], other = locale === 'ja' ? 'en' : 'ja';
  const [query, setQuery] = useState(typeof window === 'undefined' ? '' : window.location.search);
  useEffect(() => {
    document.documentElement.dataset.siteReady = 'true';
    const update = () => setQuery(window.location.search); window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  const demo = data.demos.find(item => item.key === route.key);
  return <>
    <a className="skip-link" href="#main">{locale === 'ja' ? '本文へ' : 'Skip to content'}</a>
    <header className="site-header"><a className="brand" href={`${base}${locale}/`} aria-label="remotion-jizura"><span aria-hidden="true" className="brand-symbol">j.</span><span>remotion-jizura</span></a>
      <nav aria-label={locale === 'ja' ? 'メインナビゲーション' : 'Main navigation'}>
        <a href={`${base}${locale}/`} aria-current={route.kind === 'home' ? 'page' : undefined}>{t.home}</a>
        <a href={`${base}${locale}/catalog/`} aria-current={route.kind !== 'home' ? 'page' : undefined}>{t.catalog}</a>
        <a href={`${repo}/blob/main/docs/remotion/API.md`}>{t.docs}</a>
        <a data-locale-switch href={`${base}${route.path.replace(/^(ja|en)/, other)}${query}`} lang={other} hrefLang={other}>{other === 'ja' ? '日本語' : 'EN'}</a>
      </nav>
    </header>
    <main id="main" className="site-main">
      {route.kind === 'home' ? <>
        <section className="hero"><div><p className="eyebrow">{t.eyebrow}</p><h1>{t.headline}</h1><p className="hero-description">{t.intro}</p>
          <div className="hero-actions"><a className="primary-link" href={`${base}${locale}/catalog/`}>{t.browse} <span aria-hidden="true">↗</span></a><a href={`${repo}#install-the-local-alpha`}>{t.start} →</a></div>
          <p className="alpha-note"><span>v{data.version}</span>{t.alpha}</p></div>
          <a className="hero-art" href={`${base}${locale}/catalog/enter/pop/`}><img src={base + data.demos.find(d => d.id === 'pop')!.poster} width={640} height={360} alt={locale === 'ja' ? '逐字ポップのデモを見る' : 'Explore the Pop demo'} /><span>01 / POP <span aria-hidden="true">↗</span></span></a>
        </section>
        <section className="scene-overview"><div><p className="eyebrow">SCENE & CUT</p><h2>{t.sceneTitle}</h2><p>{t.sceneBody}</p></div>
          <div className="component-cards"><article><code>JizuraScene</code><h3>{t.sceneLabel}</h3><p>{t.sceneDetail}</p></article><article><code>JizuraCut</code><h3>{t.cutLabel}</h3><p>{t.cutDetail}</p></article></div>
        </section>
        <section className="category-section"><h2>{t.categories}</h2><p>{t.categoriesBody}</p><Categories locale={locale} base={base} /></section>
      </> : route.kind === 'detail' && demo ? <Detail demo={demo} locale={locale} base={base} revision={data.sourceRevision} /> : <Catalog data={data} route={route} base={base} onQueryChange={setQuery} />}
    </main>
    <footer className="site-footer"><div><a className="brand" href={`${base}${locale}/`}>remotion-jizura</a><p>{t.footer}</p></div><div><a href={repo}>{t.github} ↗</a><p>{t.notice} <a href={`${base}media/OFL.txt`}>OFL</a></p></div></footer>
  </>;
}
