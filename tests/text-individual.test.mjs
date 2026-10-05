import assert from 'node:assert/strict';
import {test} from 'node:test';
import {JizuraError, parseLines} from '../dist/index.js';
import {resolveText} from '../dist/core/text.js';
import {autoChunks} from '../dist/core/scripts.js';
import installUtil from '../legacy/jizura/engine/util.ts';
import installLayouts from '../legacy/jizura/effects/core/layouts.ts';
import installPlanner from '../legacy/jizura/engine/planner.ts';
const err = (code, path) => e => e instanceof JizuraError && e.code === code && (!path || e.path === path);

test('automatic chunks match reference script fallback and preserve emphasis offsets', () => {
  const J = {LAYOUT_ORDER: [], ENTER_ORDER: [], EXIT_ORDER: [], HOLD_ORDER: [], DECOR_ORDER: [],
    registerBaselineAll: (_group, defs) => { J.layouts = defs; }};
  installUtil(J); installLayouts(J); installPlanner(J);
  const old = Intl.Segmenter;
  try {
    // Only the test reference uses this override; the package must never use Intl.
    Intl.Segmenter = undefined;
    const inputs = ['希望の朝だ', '新しい朝が来た', '世界中の長い長い日本語の文章を分割する',
      'カタカナだけのとても長いメロディー', 'never-ending-story', 'supercalifragilisticexpialidocious',
      '朝、夜。', 'A b c', 'é😀朝だ', '한글한국어노래가사입니다', '[ti:Song] #朝!|x', '朝 夜 😀', '𠮷野家の朝'];
    for (const text of inputs) {
      assert.deepEqual(autoChunks([...text].map(ch => ({ch, marked: false}))).map(c => c.map(t => t.ch).join('')), J.chunkText(text), text);
      assert.deepEqual(parseLines('*' + text + '*').map(c => c.emphasis), parseLines(text).map(c => [{start: 0, end: [...c.text].length}]), text);
    }
    Intl.Segmenter = class {constructor() {throw new Error('Package must not construct Segmenter');}};
    assert.equal(parseLines('希望の朝だ')[0].text, '希望の朝だ');
  } finally { Intl.Segmenter = old; }
});
