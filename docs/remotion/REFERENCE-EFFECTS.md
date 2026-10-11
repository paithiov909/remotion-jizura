# 組み込みeffectとseed

[API入口](API.md)。全factoryはroot entryからimportする。
18個の文字/decor factoryは`factory({seed?, params?})`で検証済みreadonly宣言を返す。
`EffectOptions<P>`はseedと部分params、`EffectDeclaration<G,I,P>`はgroup/id/seed/params。
`NoParams`は空parameter型。対応する入力型は`LayoutInput/EnterInput/ExitInput/HoldInput/DecorInput`。
独自宣言の扱いは[custom reference](REFERENCE-CUSTOM.md)。

| factory | group・宣言型 | params型・主な動作 |
| --- | --- | --- |
| center | layout / CenterEffect | CenterParams、中央配置・fit・offset・字幕/下線 |
| mixed | layout / MixedEffect | MixedParams、文字ごとの大小・回転・1/2行 |
| pop | enter / PopEffect | NoParams、文字別に拡大入場 |
| wipe | enter / WipeEffect | NoParams、clip入場 |
| slideLeft | enter / SlideLeftEffect | NoParams、左から入場 |
| spin | enter / SpinEffect | NoParams、seed方向の逐字回転・拡大入場 |
| fadeStagger | enter / FadeStaggerEffect | NoParams、逐字alphaと小さな上昇 |
| waveIn | enter / WaveInEffect | NoParams、alpha前線と減衰する上下波・回転 |
| drift | exit / DriftEffect | NoParams、glyph成分・polygon断片の退出 |
| shrink | exit / ShrinkEffect | NoParams、item中心へ縮小退出 |
| breathe | hold / BreatheEffect | NoParams、サイズ・字間の呼吸 |
| jitter | hold / JitterEffect | JitterParams、24Hzの微小変位/回転 |
| wave | hold / WaveEffect | WaveParams、上下波とglyph回転 |
| orbitSmall | hold / OrbitSmallEffect | OrbitSmallParams、seed方向の円軌道 |
| dangle | hold / DangleEffect | DangleParams、上端pivotの振り子 |
| kasumi | decor / KasumiEffect | DecorParams、背面の帯 |
| checkerStrip | decor / CheckerStripEffect | DecorParams、前面のchecker帯 |
| brackets | decor / BracketsEffect | BracketsParams、前面の括弧 |

## effect選択・parameter・seed

### 指定の意味

| グループ | 省略/undefined | 無効化 | 明示指定 |
| --- | --- | --- | --- |
| layout | center | 不可 | center/mixed文字列または宣言、独自layout |
| enter | pop、wipeの登録順から等確率選択 | nullで即時表示 | pop/wipe/slideLeft/spin/fadeStagger/waveInまたは対応宣言、独自enter |
| exit | spin | enter / SpinEffect | NoParams、seed方向の逐字回転・拡大入場 |
| fadeStagger | enter / FadeStaggerEffect | NoParams、逐字alphaと小さな上昇 |
| waveIn | enter / WaveInEffect | NoParams、alpha前線と減衰する上下波・回転 |
| drift | nullでendで消去 | drift/shrinkまたは対応宣言、独自exit |
| hold | breathe | nullで静止 | breathe/jitter/wave/orbitSmall/dangleまたは対応宣言、独自hold |
| decor | 1個選択：kasumi、checkerStripの順で等確率 | 空配列 `[]` | kasumi/checkerStrip/brackets/独自decorの配列（最大16個） |
| treat/bg/cam/fx/trans | 無効 | null | 受理しない |

単一effectの `false`、空文字、`"auto"`、旧 `"cut"`/`"still"`/`"none"`等はエラー。
decorのnull・単一文字列・配列内nullもエラー。同一IDの複数指定を許す。
decorは背面→文字（centerのsub/underを含む）→前面の順に描き、
同じlayer内では配列順を保つ。layerはeffect固有で、配列順で前後layerを反転しない。
現在の候補はkasumi=back、checkerStrip=front。
重み・旧history・mood・effect適合抽選は導入しない。

factoryは入力検証後に宣言のコピーだけを返す。PRNG・DOM・フォント・Canvasにアクセスしない。
呼び出し側のオブジェクトを変更せず、明示false/0を欠損として扱わない。
手書きの同じ宣言も受理する。未知のkey・group違い・ID違い・不正型はエラー。
ID文字列は `{group, id}` と等価。seed/paramsはそのグループのplan時に解決する。
旧パラメータbagを無検証で受け付けない。centerと共有decor schemaは次のとおり。

| params | 受理範囲・補完 |
| --- | --- |
| center.sx | 有限 0.25..4。補完は旧候補 `[1,1,1,1.25,1.45,0.78]` |
| center.track | 有限 0..1 em。補完は旧range(0.02,0.14) |
| center.sub/under/accent | boolean。旧chance(0.45/0.3/0.18) |
| center.ox/oy | 有限 -0.25..0.25、W/H比。補完は旧range(-0.05,0.05)/(-0.06,0.06) |
| pop/wipe/slideLeft/spin/fadeStagger/waveIn/drift/shrink/breathe | 空paramsのみ。運動の数式内の定数は公開parameterにしない |
| decor.n | 整数1..3、旧rng.int(1,3) |
| decor.right/low/accent/corner/big | boolean。旧chance(0.5/0.5/0.4/0.5/0.4) |
| decor.mode | count/index、旧rng.pickの同順 |
| decor.from/to | 整数0..20 / 30..999、旧rng.intの同範囲 |
| decor.v/r | 整数0..5 / 有限0以上1未満、旧rng.int(0,5) / rng() |

seedはparams内ではなくfactory option。旧font役割の抽選や比較adapterのPRNG呼出順は履歴へ保存した。

## 明示指定の追加params

mixed/slideLeft/spin/fadeStagger/waveIn/shrink/jitter/wave/orbitSmall/dangle/bracketsは明示指定専用で、自動候補には入らない。
全boundsはinclusive（共有decor.rのみ上限exclusive）。未知key・null・型違い・非有限数・範囲外はE_EFFECT。

| parameter | 既定・入力範囲 | 意味 |
| --- | --- | --- |
| mixed.mode | seeded line/stair/wave | 行内の縦リズム。生成候補順はline/stair/line/wave |
| mixed.rotAmp | seeded 2..10、入力0..20度 | 各itemのseed回転幅 |
| mixed.smallK | seeded 0.42..0.6、入力0.25..1 | かな等の基準比率にseed値0..0.14を加え、小さいかなはさらに0.8倍 |
| mixed.accentIdx | seeded整数0..20、入力整数0..9999 | 空白除去後のindexを文字数で剰余。漢字は対象外、本文強調を優先 |
| jitter.amount | 1、0..4 | 微小変位倍率。0で無効 |
| wave/orbitSmall/dangle.amount | 1、0..2 | holdAmountとの積を強度に使う。0は無変化。時間・seed位相は変えない |
| brackets.pad | 18、0..64px | 基本余白に現在box高さの12%を加える |
| brackets.stroke | 2.2、0.5..12px | 線幅 |
| brackets.accent | false、boolean | falseは本文色、trueはaccent色 |

kasumiは共有bagのn/rightのみ有効。nは2+(n%2)へ変換する。
checkerStripはv/right/low/accentのみ有効、v%3でpatternを選ぶ。
それ以外の共有bagのkeyは受理するが描画調整にはならない。seedはbag内parameterではなくfactory option。

## layoutと組み合わせの制約

centerは明示改行を保持し、各行を再flowする。sxとfontSize上限を含めてfitする。
center.params.track明示→Style.track明示→seed生成trackの優先順。
sub/under/accent等もseed生成されるため、motionをnullにしても完全固定layoutにはならない。
静止の固定例は[API入口](API.md#effect指定)。

mixedは空白/明示改行を取り除き、元のemphasis indexを保ったままcode pointごとに1itemを作る。
9字以下1行、10字以上2行。長文も2行のまま縮小し、2〜16字が原型の主用途。
単一の解決fontを使い、fontSizeは各glyphの上限。Style.track/leadとcenterのsub/under/offsetは使わない。
漢字1、カナ0.88、ASCII英数字0.8、約物0.42、その他smallK+seed値の比率。
各行の基準sizeは幅86%/高さ40%（2行は30%）とfontSizeの上限から決まる。

slideLeftはitem内のglyphへstaggerするので、mixedでは1文字itemが同時に入場する。
spinは0.4の逐字遅延とoutExpoで、seed符号の200度回転・scale0.15から1・alphaを開く。
fadeStaggerは0.62の逐字遅延、inOutSine alpha、元sizeの7%から上昇する。
waveInはalpha前線に続き、元sizeの66%の上下波と13度回転を入場終端へ減衰する。
3件ともparamsは空。spaceを含むitemのglyph番号を改行後も継続し、全glyph数を遅延に使う。
codePointIndexは改行を含む元本文の強調位置で、glyph番号とは別。
mixedは1文字itemごとにindex0と親itemのeffect seedを使い、同時入場する。
入場はbreatheによるsize/字間の再計測前に評価し、hold・exitと変位/回転/alphaを合成する。
旧plannerの入場時間抽選は使わずCutの入場frame数へ適応する。

shrinkは現在の各item中心へ収縮する。mixed全体を中央へ寄せる運動ではない。
jitterは量子化後の秒に対する24Hz stepを使い、amount0で無効。
waveはCut-local秒×7+i×0.75radで上下size7%・回転5度を動かす。
orbitSmallは周期1.7秒・半径size5%、親item seedのbitで方向を決め、i×0.9radの位相を加える。
dangleはseedごとの0.5〜0.78Hzと2.7倍高調波で上端をpivotに振る。
hh=item.size×item.sy/2からdx/dyを算出するため、既存custom layoutのsyも反映する。
3件ともholdAmount×amountを振幅/半径/角度に掛け、時間位相へは掛けない。
orbitSmall/dangleはその積0.01未満で無変化。breatheはNoParamsで、jitterは別のamount範囲（0..4）を持つ。
mixedではindex0と親item seedで評価し、item回転とglyph回転を合成する。
enter→hold→exit順なので、dangleはexit収縮前のitem.sizeをpivot計算へ使う。
水平組の論理上端へ適応し、旧vertical/ghost/audio/planner互換は保証しない。
caller例example.glyphWaveは別IDで、design px振幅・cycles/sec・seed位相を使い回転はない。
組み込みwaveはsize比・固定7rad/s・glyph位相0.75・hold強度・回転を使う。

bracketsは当該frameの論理boxを使い、nullなら中央の幅35〜65%/高さ40〜60%をfallbackとする。
論理boxは回転/clip/fragmentの厳密な可視境界ではない。大きいpad/strokeや縦長/offsetは端でclipされうる。
kasumi/checkerStripも前frameのbox履歴を使わず現在box、なければ静止boxを参照する。

## seedと再現条件

Scene seed既定20260922。未指定Cut seedはScene seedと**宣言index**から導く。
明示Cut seedはScene seedと宣言位置から独立する。React keyやmount/frame取得順は使わない。
抽選とparameter生成はgroupごとに独立し、decorの数/順序を変えてもenter等へ波及しない。
明示effect seedは候補抽選を変えず、補完paramsと運動乱数を固定する。
省略decor seedは配列slotに依存する。挿入/並べ替えで変わるので局所固定には各seedを明示する。
同じIDのdecorを同seedで2個指定すると同じ描画を2回合成し、alpha等が変わりうる。

部分paramsを固定しても他の自動paramsの乱数位置は変わらない。
時間/text/font/Style/Cut seed/effect seed/全paramsを固定し、同じ定義・寸法/fps・描画環境で再現する。
Cut数の変更は自動時間配分へ、mixed item数/順序の変更はmotion seedへ影響する。
旧plannerのhistory/重み/単一stream/旧project seedとの互換は保証しない。
