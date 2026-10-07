import assert from 'node:assert/strict';
import {mkdtemp, readFile, writeFile, rm, mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {randomBytes} from 'node:crypto';
import {encodeArchive, recordBody, decodeArchive, publishArchive, listComments, restoreFiles} from './effect-audit-issues.mjs';

const result = JSON.stringify({sliceId:'layout-01',text:'日本語\n絵文字🎵\r\n',entropy:randomBytes(120_000).toString('base64')},null,2)+'\n';
const summary = '# 調査結果\n\n日本語の要約。末尾改行も保持します。\n';
const archive = encodeArchive('layout-01',result,summary);
assert.ok(archive.chunks.length > 2);
const comments = Array.from({length:102},(_,i)=>({id:i+1,body:'ordinary comment',user:{login:'auditor'}}));
let posts = 0, failOn = Infinity;
const api = async (endpoint,body)=>{
  if (endpoint === 'user') return {login:'auditor'};
  if (body) {
    posts++;
    if (posts === failOn) throw Error('network failure');
    assert.ok(body.body.length <= 40_000);
    const comment = {id:comments.length+1,body:body.body,user:{login:'auditor'},html_url:'https://example.test/comment'};
    comments.push(comment); return comment;
  }
  const page = Number(endpoint.match(/page=(\d+)$/)[1]);
  return comments.slice((page-1)*100,page*100);
};
assert.equal((await listComments(7,api)).length,102);
failOn=2;
await assert.rejects(publishArchive(7,archive,'Readable evidence',api),/network failure/);
assert.throws(()=>decodeArchive(comments,'layout-01'),/No complete/);
failOn=Infinity;
const first = await publishArchive(7,archive,'Readable evidence',api);
assert.equal(first.reused,false);
assert.equal(comments.length,102+archive.chunks.length+1,'Retry must reuse the previously posted part');
const decoded = decodeArchive(comments,'layout-01');
assert.equal(decoded.result,result); assert.equal(decoded.summary,summary);
const before=posts;
assert.equal((await publishArchive(7,archive,'Readable evidence',api)).reused,true);
assert.equal(posts,before);
assert.throws(()=>decodeArchive(comments,'layout-02'),/No complete/);
const parts=comments.filter(c=>c.body.startsWith('<!-- effect-audit-archive-v1'));
assert.throws(()=>decodeArchive(comments.filter(c=>c.id!==parts[0].id),'layout-01'),/Missing archive part/);
const bad=structuredClone(comments), index=bad.findIndex(c=>c.id===parts[0].id);
const record=JSON.parse(bad[index].body.split('\n')[2]);
record.data='AAAA'+record.data.slice(4); bad[index].body=recordBody(record);
assert.throws(()=>decodeArchive(bad,'layout-01'));
const wrong=structuredClone(comments);
const wrongPart=JSON.parse(wrong[index].body.split('\n')[2]); wrongPart.sliceId='layout-02'; wrong[index].body=recordBody(wrongPart);
assert.throws(()=>decodeArchive(wrong,'layout-01'),/sliceId mismatch/);
const latest=structuredClone(comments);
latest.push({...latest.at(-1),id:999999,body:recordBody({...decoded.metadata,kind:'complete',commentIds:[123]})});
assert.throws(()=>decodeArchive(latest,'layout-01'),/Missing part IDs/);
const changedArchive=encodeArchive('layout-01',result,summary+'追記した新しい版。\n');
assert.equal((await publishArchive(7,changedArchive,'Updated readable evidence',api)).reused,false);
assert.equal(decodeArchive(comments,'layout-01').summary,summary+'追記した新しい版。\n');
const directory=await mkdtemp(path.join(tmpdir(),'effect-audit-issues-test-'));
try {
  const slice={result:'results/layout-01.json',summary:'results/layout-01.md'};
  await restoreFiles(directory,slice,decoded);
  assert.equal(await readFile(path.join(directory,slice.result),'utf8'),result);
  assert.equal(await readFile(path.join(directory,slice.summary),'utf8'),summary);
  await restoreFiles(directory,slice,decoded);
  await writeFile(path.join(directory,slice.summary),'different');
  await assert.rejects(restoreFiles(directory,slice,decoded),/Refusing to overwrite/);
  const separate=path.join(directory,'separate'); await mkdir(path.join(separate,'results'),{recursive:true});
  await writeFile(path.join(separate,slice.summary),'different');
  await assert.rejects(restoreFiles(separate,slice,decoded),/Refusing to overwrite/);
  await assert.rejects(readFile(path.join(separate,slice.result)),{code:'ENOENT'});
} finally {await rm(directory,{recursive:true,force:true});}
console.log('Passed Issue archive roundtrip, pagination, interruption/retry, reuse, corruption/missing/wrong-slice/latest-record and overwrite guards.');
