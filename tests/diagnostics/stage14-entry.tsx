import {Composition, registerRoot} from 'remotion';
import {Stage14Diagnostic} from './Stage14Diagnostic.tsx';

// Development reproduction only; absent from the ordinary Studio/Player roots.
const DiagnosticRoot = () => <>
  <Composition id="Diagnostic1080" component={Stage14Diagnostic} width={1920} height={1080} fps={24} durationInFrames={288} />
  <Composition id="DiagnosticPortrait" component={Stage14Diagnostic} width={360} height={640} fps={24} durationInFrames={288} />
</>;
registerRoot(DiagnosticRoot);
