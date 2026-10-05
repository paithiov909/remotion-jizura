import type {JizuraCutProps, JizuraSceneProps} from 'remotion-jizura';
import {glyphWave, boxRule} from '../../examples/custom/effects.tsx';

// Exact scalar inputs from stage14/run-JaUVoL; no editing or review workflow.
export type LoopCut = {id: string; cut: JizuraCutProps; caller?: {wave: {seed: number; amplitude: number; cycles: number}; rule: {seed: number; thickness: number; accent: boolean}}};
export type LoopInput = {version: 1; name: string; scene: Omit<JizuraSceneProps, 'children' | 'onInspect'>;
  cuts: LoopCut[]; image: {cutId: string; fromLocal: number; toLocal: number; target: 'lyrics' | 'scene';
    blurRadius: number; amount: number; displacement: number; bands: number; rate: number; seed: number}};

export const diagnosticInputs: Record<string, LoopInput> = {
  "original": {
    "version": 1,
    "name": "original",
    "scene": {
      "durationInFrames": 288,
      "seed": 20260922,
      "motionFps": null,
      "background": "#16324F",
      "font": {
        "family": "Noto Sans JP",
        "weight": 700,
        "style": "normal"
      },
      "style": {
        "fontSize": 64,
        "track": 0.08,
        "lead": 1.4,
        "emphasisColor": "#FFD166",
        "palette": {
          "bg": "#16324F",
          "fg": "#EEEEEE",
          "sub": "#7193A1",
          "accent": "#16F4D4",
          "accent2": "#FFD166",
          "ink": "#091625",
          "dim": "#375362"
        }
      }
    },
    "cuts": [
      {
        "id": "quiet",
        "cut": {
          "from": 0,
          "seed": 1234,
          "durationInFrames": 72,
          "enterDurationInFrames": 18,
          "exitDurationInFrames": 16,
          "text": "静かな*夜*を越え",
          "layout": {
            "group": "layout",
            "id": "center",
            "seed": 101,
            "params": {
              "sx": 1,
              "track": 0.08,
              "sub": false,
              "under": false,
              "accent": false,
              "ox": 0,
              "oy": 0
            }
          },
          "enter": {
            "group": "enter",
            "id": "wipe",
            "seed": 201
          },
          "exit": {
            "group": "exit",
            "id": "drift",
            "seed": 301
          },
          "hold": null,
          "decor": []
        },
        "caller": {
          "wave": {
            "seed": 401,
            "amplitude": 3,
            "cycles": 0.35
          },
          "rule": {
            "seed": 501,
            "thickness": 2,
            "accent": true
          }
        }
      },
      {
        "id": "arrival",
        "cut": {
          "from": 72,
          "seed": 2345,
          "durationInFrames": 72,
          "enterDurationInFrames": 18,
          "exitDurationInFrames": 16,
          "text": "新しい*朝*が来た",
          "layout": {
            "group": "layout",
            "id": "center",
            "seed": 101,
            "params": {
              "sx": 1,
              "track": 0.08,
              "sub": false,
              "under": false,
              "accent": false,
              "ox": 0,
              "oy": 0
            }
          },
          "enter": {
            "group": "enter",
            "id": "pop",
            "seed": 202
          },
          "exit": {
            "group": "exit",
            "id": "drift",
            "seed": 302
          },
          "hold": {
            "group": "hold",
            "id": "breathe",
            "seed": 402
          },
          "decor": []
        }
      },
      {
        "id": "rise",
        "cut": {
          "from": 144,
          "seed": 3456,
          "durationInFrames": 72,
          "enterDurationInFrames": 18,
          "exitDurationInFrames": 16,
          "text": "*希望*を胸に",
          "layout": {
            "group": "layout",
            "id": "mixed",
            "seed": 103,
            "params": {
              "mode": "wave",
              "rotAmp": 4,
              "smallK": 0.5,
              "accentIdx": 2
            }
          },
          "enter": {
            "group": "enter",
            "id": "slideLeft",
            "seed": 203
          },
          "exit": {
            "group": "exit",
            "id": "shrink",
            "seed": 303
          },
          "hold": {
            "group": "hold",
            "id": "jitter",
            "seed": 403,
            "params": {
              "amount": 0.3
            }
          },
          "decor": [
            {
              "group": "decor",
              "id": "brackets",
              "seed": 503,
              "params": {
                "pad": 12,
                "stroke": 1.5,
                "accent": true
              }
            }
          ]
        }
      },
      {
        "id": "finale",
        "cut": {
          "from": 216,
          "seed": 4567,
          "durationInFrames": 72,
          "enterDurationInFrames": 18,
          "exitDurationInFrames": 16,
          "text": "今こそ*光*へ",
          "layout": {
            "group": "layout",
            "id": "center",
            "seed": 101,
            "params": {
              "sx": 1,
              "track": 0.08,
              "sub": false,
              "under": false,
              "accent": false,
              "ox": 0,
              "oy": 0
            }
          },
          "enter": {
            "group": "enter",
            "id": "slideLeft",
            "seed": 204
          },
          "exit": {
            "group": "exit",
            "id": "shrink",
            "seed": 304
          },
          "hold": {
            "group": "hold",
            "id": "jitter",
            "seed": 404,
            "params": {
              "amount": 0.65
            }
          },
          "decor": [
            {
              "group": "decor",
              "id": "brackets",
              "seed": 504,
              "params": {
                "pad": 14,
                "stroke": 2.2,
                "accent": true
              }
            }
          ]
        }
      }
    ],
    "image": {
      "cutId": "finale",
      "fromLocal": 0,
      "toLocal": 36,
      "target": "scene",
      "blurRadius": 1.5,
      "amount": 0.35,
      "displacement": 0.035,
      "bands": 16,
      "rate": 12,
      "seed": 604
    }
  },
  "revised": {
    "version": 1,
    "name": "revised",
    "scene": {
      "durationInFrames": 288,
      "seed": 20260922,
      "motionFps": null,
      "background": "#16324F",
      "font": {
        "family": "Noto Sans JP",
        "weight": 700,
        "style": "normal"
      },
      "style": {
        "fontSize": 64,
        "track": 0.08,
        "lead": 1.4,
        "emphasisColor": "#FFD166",
        "palette": {
          "bg": "#16324F",
          "fg": "#EEEEEE",
          "sub": "#7193A1",
          "accent": "#16F4D4",
          "accent2": "#FFD166",
          "ink": "#091625",
          "dim": "#375362"
        }
      }
    },
    "cuts": [
      {
        "id": "quiet",
        "cut": {
          "from": 0,
          "seed": 1234,
          "durationInFrames": 72,
          "enterDurationInFrames": 18,
          "exitDurationInFrames": 16,
          "text": "静かな*夜*を越え",
          "layout": {
            "group": "layout",
            "id": "center",
            "seed": 101,
            "params": {
              "sx": 1,
              "track": 0.08,
              "sub": false,
              "under": false,
              "accent": false,
              "ox": 0,
              "oy": 0
            }
          },
          "enter": {
            "group": "enter",
            "id": "wipe",
            "seed": 201
          },
          "exit": {
            "group": "exit",
            "id": "drift",
            "seed": 301
          },
          "hold": null,
          "decor": []
        },
        "caller": {
          "wave": {
            "seed": 401,
            "amplitude": 3,
            "cycles": 0.35
          },
          "rule": {
            "seed": 501,
            "thickness": 2,
            "accent": true
          }
        }
      },
      {
        "id": "arrival",
        "cut": {
          "from": 72,
          "seed": 2345,
          "durationInFrames": 72,
          "enterDurationInFrames": 30,
          "exitDurationInFrames": 16,
          "text": "新しい*朝*が来た",
          "layout": {
            "group": "layout",
            "id": "center",
            "seed": 101,
            "params": {
              "sx": 1,
              "track": 0.08,
              "sub": false,
              "under": false,
              "accent": false,
              "ox": 0,
              "oy": 0
            }
          },
          "enter": {
            "group": "enter",
            "id": "pop",
            "seed": 202
          },
          "exit": {
            "group": "exit",
            "id": "drift",
            "seed": 302
          },
          "hold": {
            "group": "hold",
            "id": "breathe",
            "seed": 402
          },
          "decor": []
        }
      },
      {
        "id": "rise",
        "cut": {
          "from": 144,
          "seed": 3456,
          "durationInFrames": 72,
          "enterDurationInFrames": 18,
          "exitDurationInFrames": 16,
          "text": "*希望*を胸に",
          "layout": {
            "group": "layout",
            "id": "center",
            "seed": 101,
            "params": {
              "sx": 1,
              "track": 0.08,
              "sub": false,
              "under": false,
              "accent": false,
              "ox": 0,
              "oy": 0
            }
          },
          "enter": {
            "group": "enter",
            "id": "slideLeft",
            "seed": 203
          },
          "exit": {
            "group": "exit",
            "id": "shrink",
            "seed": 303
          },
          "hold": {
            "group": "hold",
            "id": "jitter",
            "seed": 403,
            "params": {
              "amount": 0.3
            }
          },
          "decor": [
            {
              "group": "decor",
              "id": "brackets",
              "seed": 503,
              "params": {
                "pad": 12,
                "stroke": 1.5,
                "accent": true
              }
            }
          ]
        }
      },
      {
        "id": "finale",
        "cut": {
          "from": 216,
          "seed": 4567,
          "durationInFrames": 72,
          "enterDurationInFrames": 18,
          "exitDurationInFrames": 16,
          "text": "今こそ*光*へ",
          "layout": {
            "group": "layout",
            "id": "center",
            "seed": 101,
            "params": {
              "sx": 1,
              "track": 0.08,
              "sub": false,
              "under": false,
              "accent": false,
              "ox": 0,
              "oy": 0
            }
          },
          "enter": {
            "group": "enter",
            "id": "slideLeft",
            "seed": 204
          },
          "exit": {
            "group": "exit",
            "id": "shrink",
            "seed": 304
          },
          "hold": {
            "group": "hold",
            "id": "jitter",
            "seed": 404,
            "params": {
              "amount": 0.65
            }
          },
          "decor": [
            {
              "group": "decor",
              "id": "brackets",
              "seed": 504,
              "params": {
                "pad": 14,
                "stroke": 2.2,
                "accent": true
              }
            }
          ]
        }
      }
    ],
    "image": {
      "cutId": "finale",
      "fromLocal": 0,
      "toLocal": 12,
      "target": "lyrics",
      "blurRadius": 1.5,
      "amount": 0.35,
      "displacement": 0.035,
      "bands": 16,
      "rate": 12,
      "seed": 604
    }
  }
};

export function buildLoopCuts(input: LoopInput): JizuraCutProps[] {
  return input.cuts.map(({cut, caller}) => caller ? {...cut,
    hold: glyphWave({seed: caller.wave.seed, params: {amplitude: caller.wave.amplitude, cycles: caller.wave.cycles}}),
    decor: [boxRule({seed: caller.rule.seed, params: {thickness: caller.rule.thickness, accent: caller.rule.accent}})]} : cut);
}
