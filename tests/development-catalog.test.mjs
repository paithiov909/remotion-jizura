import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtemp, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'vite';
import {blur} from '@remotion/effects/blur';

const root = path.resolve(import.meta.dirname, '..');
const directory = await mkdtemp(path.join(tmpdir(), 'jizura-development-catalog-'));
let data;
try {
  const entry = path.join(directory,'entry.ts');
  await writeFile(entry, [
    `export {developmentCatalog} from ${JSON.stringify(path.join(root,'examples/catalog/metadata.ts'))};`,
    `export {exampleCatalog} from ${JSON.stringify(path.join(root,'examples/catalog/entries.tsx'))};`,
    `export {demos} from ${JSON.stringify(path.join(root,'site/manifest.mjs'))};`,
    `export {catalogPresentation} from ${JSON.stringify(path.join(root,'examples/catalog/presentation.ts'))};`,
    `export {metadata} from ${JSON.stringify(path.join(root,'site/metadata.ts'))};`,
    `export {offsetLines, glyphWave, boxRule} from ${JSON.stringify(path.join(root,'examples/custom/effects.tsx'))};`,
    `export {getEffectCatalog} from ${JSON.stringify(path.join(root,'dist/index.js'))};`,
  ].join('\n'));
  await build({configFile:false, root, logLevel:'silent', define:{'process.env.NODE_ENV':'"development"'},
    build:{outDir:path.join(directory,'out'), lib:{entry,formats:['es'],fileName:()=> 'facts.mjs'},minify:false}});
  data = await import(pathToFileURL(path.join(directory,'out/facts.mjs')));
} finally {await rm(directory,{recursive:true,force:true});}
const selected = (process.env.JIZURA_TEST_EFFECT || 'offsetLines,glyphWave,boxRule,blur').split(',');

test('local examples and site use the same development facts and retain package exclusion', () => {
  assert.equal(data.metadata,data.developmentCatalog);
  assert.deepEqual(data.exampleCatalog.map(({visual,...facts})=>facts),data.developmentCatalog.filter(e=>`${e.group}/${e.id}` in data.catalogPresentation));
  assert.deepEqual(data.exampleCatalog.map(e=>`${e.group}/${e.id}`),Object.keys(data.catalogPresentation));
  assert.deepEqual(data.demos.map(d=>d.key).sort(),Object.keys(data.catalogPresentation).sort());
  assert.equal(data.demos.length,17);
  const ids = data.getEffectCatalog().map(e=>e.id);
  assert.deepEqual(data.developmentCatalog.slice(0,ids.length),data.getEffectCatalog());
  assert.deepEqual(data.developmentCatalog.slice(ids.length).map(e=>e.id),
    ['example.offsetLines','example.glyphWave','example.boxRule','dev.remotion.effects.blur']);
  for (const e of data.developmentCatalog.slice(ids.length)) {
    assert.equal(ids.includes(e.id),false);
    assert.equal(/[\u3040-\u30ff\u3400-\u9fff]/u.test(JSON.stringify(e)),false);
    assert.equal('visual' in e,false);
    assert.ok(e.name && e.description && e.conditions.length && e.constraints.length);
  }
});
test('caller adapters retain factory meanings, accepted bounds, units and fixed defaults', () => {
  for (const id of ['offsetLines','glyphWave','boxRule'].filter(id=>selected.includes(id))) {
    const factory=data[id], e=data.developmentCatalog.find(e=>e.id===factory.metadata.id);
    assert.deepEqual(Object.keys(e.parameters),Object.keys(factory.metadata.schema));
    for (const [key,p] of Object.entries(e.parameters)) {
      const field=factory.metadata.schema[key];
      assert.equal(p.description,field.description);assert.equal(p.unit,field.unit);
      assert.deepEqual(p.default,{kind:'fixed',value:field.default});
      if (p.type==='number') {assert.equal(p.bounds,'input');assert.equal(p.min,field.min);assert.equal(p.max,field.max);}
      assert.doesNotThrow(()=>factory({params:{[key]:p.default.value}}));
    }
  }
});
if (selected.includes('blur')) test('blur reads installed editor facts while required runtime radius remains unbounded', () => {
  const e=data.developmentCatalog.find(e=>e.id==='dev.remotion.effects.blur');
  const descriptor=blur({radius:0}).definition;
  assert.deepEqual(Object.keys(e.parameters),Object.keys(descriptor.schema));
  for (const [key,p] of Object.entries(e.parameters)) {
    assert.deepEqual(p.default,{kind:'fixed',value:descriptor.schema[key].default});
    if (p.type==='number') {assert.equal(p.bounds,'editor');assert.equal(p.min,descriptor.schema[key].min);assert.equal(p.max,descriptor.schema[key].max);}
  }
  assert.equal(e.parameters.radius.required,true);
  assert.equal(e.parameters.radius.unit,'px');
  assert.throws(()=>blur({}),/finite number/);
  for (const radius of [-1,0,101]) assert.doesNotThrow(()=>blur({radius}));
  for (const radius of [NaN,Infinity,'4',null]) assert.throws(()=>blur({radius}),/finite number/);
  for (const key of ['horizontal','vertical','disabled']) {
    assert.doesNotThrow(()=>blur({radius:4,[key]:false}));
    assert.doesNotThrow(()=>blur({radius:4,[key]:0}));
  }
});
