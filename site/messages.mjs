export const ui = {
  home: 'Overview', catalog: 'Motions', github: 'GitHub', docs: 'API reference',
  eyebrow: 'LYRIC MOTION FOR REMOTION', headline: 'Give words a moving landscape.',
  intro: 'remotion-jizura is a toolkit for creating lyric videos and animated typography with Remotion. Arrange text, choreograph entrances and exits, and add visual details—all in code.',
  browse: 'Explore the motions', start: 'Start with a small Scene',
  alpha: 'Currently an alpha, not yet published to npm. See the repository README for installation and supported versions.',
  sceneTitle: 'One Scene. A few Cuts.',
  sceneIntro: 'In remotion-jizura, you can declare motion with two types of components.',
  sceneBody: 'JizuraScene manages timing, fonts, and rendering, while JizuraCut defines the text and its animation. Fixed inputs and random seeds ensure reproducible results in the same environment.',
  sceneLabel: 'A container for time and drawing', sceneDetail: 'Set the scene duration, font and palette.',
  cutLabel: 'A unit of words and expression', cutDetail: 'Choose text, timing, layout, motion and decoration.',
  categories: 'Ways to move words', categoriesBody: 'Pick a category to explore motion and its code.',
  catalogIntro: 'Search by name or ID. Cards are still images. Press play on a detail page to activate one demo.',
  search: 'Search names, IDs and descriptions', searchButton: 'Search', group: 'Category', origin: 'Implementation', all: 'All', reset: 'Clear filters',
  count: 'results', none: 'No matching motions. Try another query or different filters.', previous: 'Previous', next: 'Next',
  play: 'Play demo', loading: 'Loading the demo…', error: 'The demo did not load.', retry: 'Try again', reload: 'Reload page', poster: 'Still poster of the demo',
  video: 'Rendered video', player: 'Fixed Player demo', fixed: '640 × 360 · 24 fps · 4 seconds · fixed seed',
  code: 'Code for this demo', copy: 'Copy code', copied: 'Copied', copyError: 'Copy failed. Select and copy the code manually.',
  conditions: 'Usage requirements', constraints: 'Limitations', params: 'Parameters', noParams: 'This effect has no adjustable parameters. Set timing on the Cut.',
  parameter: 'Parameter', range: 'Type / range', default: 'Default', usage: 'Usage', input: 'Fixed demo inputs',
  seeded: 'Seeded', effective: 'Used in drawing', ignored: 'Accepted, unused', editor: 'Editor bounds', required: 'Required',
  source: 'Implementation source', rights: 'Rights and licenses', back: 'Back to category', single: 'Single-effect example',
  footer: 'Short words. Moving expressions.', notice: 'Noto Sans JP used in the demos is licensed under OFL.',
  resultPages: 'Result pages', skip: 'Skip to content', navigation: 'Main navigation',
  popAlt: 'Explore the Pop demo', pause: 'Pause', resume: 'Play', position: 'Playback position', replay: 'Replay',
  siteTitle: 'Lyric motion for Remotion', siteDescription: 'A package for drawing lyric motion on a Remotion canvas. Explore effects, fixed demos and code.',
  demoNote: 'About this demo', inputBounds: 'Input bounds', unit: 'Unit', thirdParty: 'Third-party notices',
  backend: 'Backend', autoSelect: 'Automatic selection', catalogEyebrow: 'MOTION CATALOG', sceneEyebrow: 'SCENE & CUT',
  japanese: 'Japanese', english: 'English',
};
export const originNames = {'builtin': 'Package · text / decoration', 'native-image': 'Package · image', 'caller-example': 'Caller-defined example', 'standard-image': 'Remotion standard'};
export const groupNames = {layout: 'Layout', enter: 'Entrance', hold: 'Hold', exit: 'Exit', decor: 'Decoration', image: 'Image'};

export const rights = 'Original text written for this site. Code and demos: MIT. Font: OFL.';
// Editorial facts describe these demos, not effect specifications.
export const demoNotes = {
  'layout/center': 'This demo disables subtitles and the underline.',
  'image/io.jizura.sliceGlitch': 'This demo plays a rendered video. Playback does not require the image effect runtime.',
  'image/dev.remotion.effects.blur': 'This demo plays a rendered video. Playback does not run the blur effect or require HtmlInCanvas. The blur radius varies from 0 to 12 pixels.',
};
