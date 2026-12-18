# Changelog

## 0.8.2 - 2026-12-18

- Link the package homepage to the dedicated project guide.

## 0.8.1 - 2026-11-02

- Normalize Git text to LF for identical package-source hashes across Windows and Linux while retaining CRLF for Windows command scripts.

## 0.7.0 - 2026-10-21

- Add optional source-clock word intervals to lyric audition and visibly highlight the active word.
- Preserve the full current line and separate simultaneous lead/backing words through explicit line identity.
- Keep line-only callers unchanged, add forced-colour styling and document host-controlled highlight tokens.

## 0.6.0 - 2026-10-21

- Add opt-in timed-lyric subtitles over cover artwork using the existing selected audio and loop transport.
- Support editable line lanes, lyric-lane selection and host-adapted start/end or start-only lines with explicit gaps.
- Add responsive cover preview, hide/show controls and accurate missing artwork/lyrics states.
- Include a synthetic two-channel demo, browser regression/capture script and illustrated guide.
- Update the pinned Vite patch within its existing supported range; dependency audit is clean.

## 0.5.0 - 2026-10-17

- Add a dedicated accessible keyframe timing lane for reusable visual authoring.
- Reuse source-clock beat snapping, deterministic drag/nudge editing and existing playback.
- Preserve compatibility with previous lyric, cue and word lanes.


## 0.4.0 - 2026-10-17

- Add fixed-BPM and sample-frame-accurate variable-tempo clock matching.
- Add editable per-line lyrics, word timings and cue positions.
- Add optional beat snapping, parent-line constraints and keyboard editing.
- Preserve existing timeline, playback and loop compatibility.

## 0.2.2 - 2026-10-08

- Add explicit agent capability, improvement, validation and upstream PR guidance to the README and contributor instructions.

## 0.2.1 - 2026-10-08

- Add an original tool-specific vector logo and PNG companion in the shared DanceFlow visual style.
- Clarify package descriptions from reviewed documentation and KeywordMoves literal-source evidence, without claims of measured search demand.
- Link package descriptions and READMEs to Kieran Simkin’s website and retain branding files in installable packages.


## 0.2.0 - 2026-10-08

- Add sample-frame loop regions, selection, enable/disable, loop zoom and exact excerpt downloads.
- Add buffered loop playback, shared master-clock playhead, source-change cleanup and explicit playback error callbacks.
- Keep selection separate from autoplay and preserve normal paused-seek behaviour.
- Publish the existing loop implementation as a versioned package rather than an unversioned Git dependency.
- Update the source-map-js development dependency to the version fixing GHSA-68fv-2mgg-jv7q; npm audit reports no vulnerabilities.
- Preserve LF package inputs across platforms so local and CI archives can be compared exactly.

## 0.1.3 — 2026-09-28

- Publish the GitHub Packages copy from an explicit local folder path.
- Verify an existing npm version by tarball checksum before skipping a duplicate upload.
- Complete the npm trusted-publisher bootstrap and document the verified recovery path.

## 0.1.2 — 2026-09-28

- Build and retain an installable package artifact during every CI run.
- Publish GitHub releases to npmjs, GitHub Packages and the GitHub release assets.
- Verify that a release tag exactly matches the package version before publishing.
- Update Vitest to the maintained 4.1 line containing the path-traversal fix.

## 0.1.1 — 2026-09-28

- Build distributable files automatically when the package is installed from GitHub.

## 0.1.0 — 2026-09-28

- Extract the shared audio transport and horizontal sequence timeline from StemLab.
- Add typed waveform, image, marker, block, note, curve, matrix, summary, text and artifact lanes.
- Add fit/zoom, scroll-window reporting, click-to-seek and follow-playhead behaviour.
- Ship ESM, CommonJS, declarations and isolated CSS.
