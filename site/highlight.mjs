import Prism from 'prismjs';
import 'prismjs/components/prism-jsx.js';
import 'prismjs/components/prism-typescript.js';
import 'prismjs/components/prism-tsx.js';

// React owns the markup in both static pages and the hydrated app.
Prism.manual = true;
export const highlight = code => Prism.highlight(code, Prism.languages.tsx, 'tsx');
