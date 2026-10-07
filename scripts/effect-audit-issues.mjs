import assert from 'node:assert/strict';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {gzipSync, gunzipSync} from 'node:zlib';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {repo, sha256} from './effect-audit-model.mjs';
import {loadContext, validateResult} from './validate-effect-audits.mjs';

const repository = 'paithiov909/remotion-jizura';
const marker = 'effect-audit-archive-v1';
const limit = 40_000;
const payloadLimit = limit - 1000;
const maxArchiveBytes = 32 * 1024 * 1024;

export function encodeArchive(sliceId, result, summary) {
  assert.ok(summary.trim(), 'Summary is empty');
  const bytes = Buffer.from(JSON.stringify({sliceId, result, summary}));
  assert.ok(bytes.length <= maxArchiveBytes, 'Archive too large');
  const data = gzipSync(bytes).toString('base64');
  const metadata = {format:marker, sliceId, archiveHash:sha256(bytes),
    resultHash:sha256(Buffer.from(result)), summaryHash:sha256(Buffer.from(summary)),
    encoding:'gzip+base64', parts:Math.ceil(data.length / payloadLimit)};
  return {metadata, chunks:Array.from({length:metadata.parts},(_,i)=>data.slice(i*payloadLimit,(i+1)*payloadLimit))};
}

export function recordBody(record) {
  return `<!-- ${marker} -->\n\`\`\`json\n${JSON.stringify(record)}\n\`\`\`\n`;
}

export function parseRecord(comment) {
  // Human comments and historical links are never interpreted as instructions.
  const match = comment.body?.match(/^<!-- effect-audit-archive-v1 -->\n```json\n([^\n]+)\n```(?:\n|$)/);
  if (!match) return null;
  const record = JSON.parse(match[1]);
  assert.equal(record.format, marker, 'Unknown archive format');
  return record;
}

export function decodeArchive(comments, sliceId) {
  const records = comments.map(comment=>({comment, record:parseRecord(comment)}));
  const candidates = records.filter(({record})=>record?.kind === 'complete' && record.sliceId === sliceId)
    .sort((a,b)=>b.comment.id-a.comment.id);
  assert.ok(candidates.length, `No complete archive for ${sliceId}`);
  const {comment, record:metadata} = candidates[0];
  assert.equal(metadata.encoding,'gzip+base64');
  for (const key of ['archiveHash','resultHash','summaryHash']) assert.match(metadata[key],/^[a-f0-9]{64}$/);
  assert.ok(Number.isSafeInteger(metadata.parts) && metadata.parts > 0 && metadata.parts <= 2048, 'Invalid part count');
  assert.equal(metadata.commentIds?.length, metadata.parts, 'Missing part IDs');
  assert.equal(new Set(metadata.commentIds).size,metadata.parts,'Duplicate part IDs');
  const chunks = metadata.commentIds.map((id,index)=>{
    const item = records.find(item=>item.comment.id === id);
    assert.ok(item?.record, `Missing archive part ${index+1}`);
    const part = item.record;
    for (const key of ['format','sliceId','archiveHash','resultHash','summaryHash','encoding','parts'])
      assert.equal(part[key],metadata[key],`Archive part ${key} mismatch`);
    assert.equal(part.kind,'part'); assert.equal(part.index,index);
    assert.equal(item.comment.user?.login,comment.user?.login,'Archive author mismatch');
    assert.ok(typeof part.data === 'string' && part.data.length > 0 && part.data.length <= limit && /^[A-Za-z0-9+/=]+$/.test(part.data),'Invalid payload');
    return part.data;
  });
  const data = chunks.join('');
  const compressed = Buffer.from(data,'base64');
  assert.equal(compressed.toString('base64'),data,'Invalid base64');
  const bytes = gunzipSync(compressed,{maxOutputLength:maxArchiveBytes});
  assert.equal(sha256(bytes),metadata.archiveHash,'Archive hash mismatch');
  const archive = JSON.parse(bytes.toString('utf8'));
  assert.equal(archive.sliceId,sliceId,'Archive slice mismatch');
  assert.equal(typeof archive.result,'string'); assert.equal(typeof archive.summary,'string');
  assert.equal(sha256(Buffer.from(archive.result)),metadata.resultHash,'Result hash mismatch');
  assert.equal(sha256(Buffer.from(archive.summary)),metadata.summaryHash,'Summary hash mismatch');
  assert.ok(archive.summary.trim(),'Summary is empty');
  return {...archive, metadata, comment};
}

export function ghAPI(endpoint, body) {
  const args = ['api',endpoint];
  if (body !== undefined) args.push('--method','POST','--input','-');
  return JSON.parse(execFileSync('gh',args,{encoding:'utf8',input:body === undefined ? undefined : JSON.stringify(body),maxBuffer:64*1024*1024}));
}

export async function listComments(issue, api = ghAPI) {
  const comments = [];
  for (let page=1;;page++) {
    const batch = await api(`repos/${repository}/issues/${issue}/comments?per_page=100&page=${page}`);
    assert.ok(Array.isArray(batch),'Expected comment page');
    comments.push(...batch);
    if (batch.length < 100) return comments;
  }
}

export async function publishArchive(issue, archive, evidence, api = ghAPI) {
  const comments = await listComments(issue,api);
  const {metadata,chunks} = archive;
  assert.ok((recordBody({...metadata,kind:'complete',commentIds:chunks.map(()=>Number.MAX_SAFE_INTEGER)}) + '\n## 調査結果と受け渡し\n\n' + evidence).length <= limit,'Summary comment exceeds 40,000 characters');
  const completed = comments.filter(comment=>{
    const record = parseRecord(comment);
    return record?.kind === 'complete' && record.sliceId === metadata.sliceId;
  }).sort((a,b)=>b.id-a.id);
  if (completed.length && parseRecord(completed[0]).archiveHash === metadata.archiveHash) {
    decodeArchive(comments,metadata.sliceId);
    return {comment:completed[0],reused:true};
  }
  const author = (await api('user')).login;
  const commentIds = [];
  const endpoint = `repos/${repository}/issues/${issue}/comments`;
  for (const [index,data] of chunks.entries()) {
    const part = {...metadata,kind:'part',index,data};
    const body = recordBody(part);
    assert.ok(body.length <= limit,'Part comment exceeds 40,000 characters');
    const existing = comments.find(comment=>comment.user?.login === author && JSON.stringify(parseRecord(comment)) === JSON.stringify(part));
    const posted = existing ?? await api(endpoint,{body});
    commentIds.push(posted.id);
  }
  const body = recordBody({...metadata,kind:'complete',commentIds}) + '\n## 調査結果と受け渡し\n\n' + evidence;
  assert.ok(body.length <= limit,'Summary comment exceeds 40,000 characters');
  const comment = await api(endpoint,{body});
  // Verify the server's actual stored content, not only the outgoing payload.
  const restored = decodeArchive(await listComments(issue,api),metadata.sliceId);
  assert.equal(restored.metadata.archiveHash,metadata.archiveHash);
  return {comment,reused:false};
}

export async function restoreFiles(directory, slice, archive) {
  const pairs = [[path.join(directory,slice.result),archive.result],[path.join(directory,slice.summary),archive.summary]];
  // Preflight both files before writing either one.
  const missing = [];
  for (const [file,text] of pairs) {
    try {assert.equal(await readFile(file,'utf8'),text,`Refusing to overwrite different file: ${file}`);}
    catch (error) {if (error.code !== 'ENOENT') throw error; missing.push([file,text]);}
  }
  for (const [file,text] of missing) {
    await mkdir(path.dirname(file),{recursive:true});
    await writeFile(file,text,{flag:'wx'});
  }
}

async function main() {
  const [command,...args] = process.argv.slice(2);
  assert.ok(['publish','restore'].includes(command),'Usage: node scripts/effect-audit-issues.mjs publish|restore --slice=<ID> --issue=<number>');
  const opts = {};
  for (const arg of args) {
    const match = arg.match(/^--(slice|issue)=(.+)$/);
    assert.ok(match && !Object.hasOwn(opts,match[1]),`Unknown/repeated argument: ${arg}`);
    opts[match[1]]=match[2];
  }
  assert.match(opts.issue ?? '',/^[1-9][0-9]*$/,'A positive issue number is required');
  const context = await loadContext();
  const slice = context.manifest.slices.find(slice=>slice.id === opts.slice);
  assert.ok(slice,`Unknown slice: ${opts.slice}`);
  const issue = await ghAPI(`repos/${repository}/issues/${opts.issue}`);
  assert.ok(!issue.pull_request && issue.title.match(/\b21-([a-z0-9-]+)\b/)?.[1] === slice.id,'Issue must identify the assigned 21-slice');
  if (command === 'publish') {
    const result = await readFile(path.join(repo,slice.result),'utf8');
    const summary = await readFile(path.join(repo,slice.summary),'utf8');
    const checked = validateResult(JSON.parse(result),context,{sliceId:slice.id,requireComplete:true});
    const archive = encodeArchive(slice.id,result,summary);
    // The archive contains the exact original summary. Readable prose comes first;
    // historical workspace links are marked as local paths rather than broken URLs.
    const readable = summary.replace(/\[([^\]]+)\]\((?!https?:)([^)]+)\)/g,(_,label,target)=>`${label} (local: ${target})`);
    const evidence = `${readable}\n\n### 保存時の確認\n\n\`validateResult(..., {sliceId: '${slice.id}', requireComplete: true})\`：成功。\n\n\`\`\`json\n${JSON.stringify(checked)}\n\`\`\`\n\nsource/schema検査のみ。描画成立や採用判断の認定ではありません。復元後は \`node scripts/validate-effect-audits.mjs --slice=${slice.id} --require-complete\` で確認してください。\n`;
    const posted = await publishArchive(opts.issue,archive,evidence);
    console.log(JSON.stringify({sliceId:slice.id,archiveHash:archive.metadata.archiveHash,parts:archive.metadata.parts,url:posted.comment.html_url,reused:posted.reused}));
  } else {
    const archive = decodeArchive(await listComments(opts.issue),slice.id);
    const checked = validateResult(JSON.parse(archive.result),context,{sliceId:slice.id,requireComplete:true});
    await restoreFiles(repo,slice,archive);
    console.log(JSON.stringify({restored:slice.id,archiveHash:archive.metadata.archiveHash,url:archive.comment.html_url,checked}));
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  main().catch(error=>{console.error(`Effect audit Issue transfer failed: ${error.message}`);process.exitCode=1;});
