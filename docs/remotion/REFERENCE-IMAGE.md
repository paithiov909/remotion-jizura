# Remotion native画像effect

[API入口](API.md)。`sliceGlitch`は`EffectDescriptor`を返す画像factory。
公開`SliceGlitchParams`はamount/displacement/bands/seed/frame/fps/rateのoptional number入力。
Remotion factoryの共通option `disabled?: boolean`も使えるが、SliceGlitchParams自身のkeyではない。
文字の宣言とは別で、Scene/Cutのeffect propsやfxには渡さない。

全paramsは省略/undefinedで既定値。有限number、範囲・整数条件を検証し、
未知key・null・不正値をfactory時に `TypeError` とする（文字用のJizuraErrorではない）。

| parameter | 既定・範囲 | 意味 |
| --- | --- | --- |
| amount | 0.65、0..1 | 横変位の強度。0はpass-through |
| displacement | 0.05、0..0.2 | target幅に対する最大変位の割合 |
| bands | 18、整数1..128 | 全高を分割する横帯数 |
| seed | 1234、uint32 | 各帯・時間tickのpattern seed |
| frame | 0、非負safe整数 | callerが渡すCut-local frame |
| fps | 24、0より大きく1000以下 | frameから秒への換算 |
| rate | 12、0..120 | 1秒あたりのpattern更新数。0は固定pattern |
| disabled | false、boolean | Remotionの標準無効化。加工chainがskipする |

tickは `floor(frame * (rate / fps))`。seed/tick/bandからstateless hashを作り、
約45%の帯を水平へ整数pixel移動する。前frame・外部時計・Math.randomに依存しない。
factoryはhookを使わず、Composition/Sequence開始位置を加算しない。
Scene.motionFpsとも独立する。effectKeyは全解決paramsとRemotionのdisabled値を含む。

Canvas2D backend。targetを毎回clearしてsourceを帯単位で描き、端の移動分はwrapする。
空の背景を塗らず、alphaを持つ画像をそのまま移動する。旧sliceの重ね描き/alphaGuardとは
異なる適応で、旧pixel・旧planner/seed互換は主張しない。setupはnull、独自buffer/履歴なし。
targetとchain資源はRemotionが所有し、文字用の資源hookは追加しない。
同targetへの効果は配列順。blur→sliceとslice→blurは別の加工順になる。
Standard schemaはRemotionのInteractivitySchemaで、独自effectのEffectSchemaではない。

JIZURA接続は利用側の単一 `HtmlInCanvas` wrapperを採用した。
通常canvasへeffects propsを付けたり、内部refを取得するAPIは追加しない。
`background={null}` のSceneを包めば歌詞/decor層、背景色付きSceneなら背景込みになる。
wrapper外のDOM/背景は加工対象外。複数Scene/任意DOM全合成は保証しない。
独立画像は公開 `CanvasImage` で同factoryを使用する。

[実例](../../examples/image-effects/ImageEffects.tsx)は同じCut宣言を
resolveSceneへ渡し、解決済み `[from,end)`、Cut seed、frame-fromから加工を発火する。
空白はdisabled、Cut開始でframe0へ戻り、終了frameでは無効化する。
これはcaller側のsidecarで、新しいCut.fx/decor指定や保存project契約ではない。

Chrome149以降のHTML-in-Canvas flag、採用Remotion4.0.532を前提とする試作。
比較harnessはpixelDensity1、blur WebGL2をswangle、sliceを2dで使用する。
採用実装はHtmlInCanvasのnestingを拒否する。portableな汎用DOM加工保証には広げない。
font/初回Canvas描画は既存Sceneの待機、capture/chain/paintはHtmlInCanvasの待機に従い、
別のsetTimeoutによるproduction描画同期や新しい出力callbackを設けない。


スタンドアロンの例：

```tsx
import {CanvasImage, staticFile, useCurrentFrame} from 'remotion';
import {sliceGlitch} from 'remotion-jizura';
export const GlitchedImage = () => {
  const frame = useCurrentFrame();
  return <CanvasImage src={staticFile('image.png')}
    effects={[sliceGlitch({seed: 1234, frame, fps: 24})]} />;
};
```

標準blurは別package `@remotion/effects@4.0.532`からimportする。
そのschema/default/editor rangeをsliceの入力契約と混ぜない。
描画比較のbackend・取得条件は[PORTING](PORTING.md)。
1080p/swangle/performanceの未解決条件は[技術課題](https://github.com/paithiov909/remotion-jizura/issues/11)。
