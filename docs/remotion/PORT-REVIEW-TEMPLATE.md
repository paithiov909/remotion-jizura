<a id="移植技術検証記録template"></a>

# Porting and technical validation record template

Copy this template into the assigned Issue or pull request for a run from [Porting](PORTING.md).
Do not add a result document to the repository.
Keep technical completion, agent viewing, listing, publication, and optional later feedback separate.
Human replies, baseline acceptance, and site completion are not implementation gates.
State reasons for items that do not apply. Mark unperformed items as unverified.
A successful `handoff.json` starts the record. It does not automatically complete the whole port.

<a id="対象入力"></a>

## Targets and inputs

- Effect group/ID, public name, source/reference source:
- Original features, adaptation reasons, and effects of adaptation:
- Case ID, case.json, input.json, absolute run path:
- Frames/intervals, seeds, resolved parameters, font hash, dimensions/fps/motionFps/backend:

<a id="実装技術検証"></a>

## Implementation and technical validation

- Status: not run / failed / passed. Commands, date, result.json:
- Types/contracts and invalid input handling:
- Seeks, remounts, cache recreation, and parallel rendering:
- Drawing: anchor, alpha, clear, geometry diagnostics, and their limits:
- Old source reference: adapter corrections, pixel differences, explained and unresolved differences:
- New regression: reference run, matching environment/inputs, raw differences, candidate or accepted baseline:
- Different-condition viewing: changed conditions, separate from regression comparisons:
- PNG/video/JSON outputs: video validity, lossy differences, and pixel equality recorded separately:

<a id="担当agentの目視"></a>

## Agent visual inspection

- Status: unverified / PNG viewed / sampled video frames viewed / continuous playback viewed:
- Artifact and case/frame, readable content, original features, motion/emphasis/composition:
- Intended overflow/invisibility, clipping/readability concerns:
- Findings from local edits and restoration:

<a id="任意の回帰基準記録"></a>

## Optional baseline decision

- Status: candidate / accepted / rejected. Capture alone does not mean acceptance:
- Decision owner, reasons, conditions, reference artifacts, fixture origin/capture conditions if needed:
- Unverified conditions, limitations, next work, assigned Issue:

<a id="技術完了の判断"></a>

## Technical completion decision

- batchID, every target key, source revision, implementation commit, assigned Issue/specification permalink, status: not run / failed / technical-complete:
- Shared capability Issues, accepted commits/checks, or no dependencies:
- Original features, intended adaptation, required validation, remaining limits, decision reasons:
- Routine/public consumer and selected commands, dates, seconds, result paths:
- Agent viewing scope and unverified conditions. Human replies are separate:

<a id="掲載issueへの引継ぎ"></a>

## Listing handoff

- Listing status: not-started / intake-ready / listed-awaiting-publish / published. Issue, batchID, every key, implementation result permalink:
- Effect group/ID, public imports, shared definition/catalog/reference/source links:
- Expression description, fixed scalar inputs/seeds/time/font hash/dimensions/fps, minimal demo code:
- Single/combined intent, runtime requirements, intended differences, clipping and other limits:
- Individual commands/results/reference PNGs/videos. Validation media is not automatically a public asset:
- Next work, translation/media prerequisites, unverified conditions. An unlisted package implementation can finish before these:

<a id="任意の後日feedback"></a>

## Optional later feedback

- Status: none / separate Issue. Issue, target effect, required fix scope:
- Keep the technical completion record unchanged by feedback status:
- Assess new fixes as separate work:
