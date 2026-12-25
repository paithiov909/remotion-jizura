import {spawnSync} from 'node:child_process';
const files = ["tests/scaffold.test.mjs", "tests/text.test.mjs", "tests/scene-plan.test.mjs", "tests/canvas.test.mjs", "tests/frame.test.mjs", "tests/camera.test.mjs", "tests/effects.test.mjs", "tests/custom.test.mjs", "tests/image-effects.test.mjs", "tests/catalog.test.mjs", "tests/batch.test.mjs", "tests/availability.test.mjs"];
if (process.argv.slice(2).some(a=>a!=='--list')) throw new Error('Only --list is supported');
if (process.argv.includes('--list')) {console.log(files.join('\n')); process.exit(0);}
const start = performance.now();
const result = spawnSync(process.execPath, ['--import', './scripts/no-legacy.mjs', '--test', '--test-isolation=none', ...files], {stdio: 'inherit'});
console.log(`Routine contracts/availability: ${((performance.now()-start)/1000).toFixed(2)}s; no legacy or per-effect rendering`);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
