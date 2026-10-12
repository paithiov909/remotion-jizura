import {ScenePlayer} from './player.tsx';
import {Demo} from './HomeScene.tsx';
import type {Locale} from './types.ts';

export function HomePlayer(props: {base: string; locale: Locale; onError: () => void; onReplay: () => void}) {
  return <ScenePlayer {...props} component={Demo} />;
}
