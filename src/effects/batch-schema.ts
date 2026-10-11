import type {EffectSchema} from '../custom-types.js';
// Effects outside the pilot migration retain their existing schema path.
export const batchSchemas: Readonly<Record<string, EffectSchema>> = {
  jitter: {amount: {type: 'number', min: 0, max: 4, default: 1, description: '旧fx.motionに相当する変位倍率。0で無効。回転は旧4度×hold量、閾値0.2px。'}},
  wave: {amount: {type: 'number', min: 0, max: 2, default: 1, description: '上下振幅と回転の倍率。0で無変化、時間位相は不変。'}},
  orbitSmall: {amount: {type: 'number', min: 0, max: 2, default: 1, description: '円軌道半径の倍率。hold量との積0.01未満は無変化。'}},
  dangle: {amount: {type: 'number', min: 0, max: 2, default: 1, description: '振り子角度の倍率。hold量との積0.01未満は無変化。'}},
};
