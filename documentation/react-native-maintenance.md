# React Native Maintenance Provenance

Date: 2026-08-03

## Local branch topology

| Ref | Kind | Target |
| --- | --- | --- |
| `master` | upstream-tracking branch | `eee359d0790002115a1156a9833c54f4bcd44c1d` |
| `react-native` | maintained integration branch | `eee359d0790002115a1156a9833c54f4bcd44c1d` |
| `integration/futurepress-eee359d` | Phase 4 staging branch | `eee359d0790002115a1156a9833c54f4bcd44c1d` |
| `victor-baseline` | archival branch | `ecae50fabb54370995410578a704179088d5af20` |
| `futurepress-baseline-eee359d` | annotated tag | `eee359d0790002115a1156a9833c54f4bcd44c1d` |
| `victor-baseline-ecae50f` | annotated tag | `ecae50fabb54370995410578a704179088d5af20` |

## Remote provenance

| Remote | URL | Role |
| --- | --- | --- |
| `origin` | `git@github.com:masonbrothers/epub.js.git` | maintained fork |
| `upstream` | `git@github.com:futurepress/epub.js.git` | FuturePress source of truth |
| `victor` | `git@github.com:victorsoares96/epub.js.git` | React Native behavior source |

## Toolchain snapshot

- Node: `v24.13.0`
- npm: `11.6.2`
- FuturePress baseline: `eee359d0790002115a1156a9833c54f4bcd44c1d`
- Victor baseline: `ecae50fabb54370995410578a704179088d5af20`
- Merge base: `f09089cf77c55427bfdac7e0a4fa130e373a19c8`
- Divergence at capture time: FuturePress `5` commits ahead, Victor `20` commits ahead

## License lineage

- Base engine license remains `BSD-2-Clause` via [`license`](../license).
- Victor's ahead-of-upstream history does not modify the license file.
- The current delta is limited to engine source, typings, examples, and package metadata; no new license text was introduced in `master..victor/master`.

## Victor delta inventory

| Behavior group | Victor commits | Primary files | Notes |
| --- | --- | --- | --- |
| Nested-folder navigation | `14e3b4a`, `9c2ac40` | `src/book.js`, `src/navigation.js`, `src/utils/path.js` | Resolves TOC item hrefs relative to the nav document instead of assuming the package root. |
| Annotation styling and update lifecycle | `323a377`, `47e2e36`, `992ce8a`, `9119f09`, `73ad6da`, `7f04a1b`, `a3e4397`, `d3558a6`, `ecae50f` | `src/annotations.js`, `types/annotations.d.ts`, `examples/highlights.html` | Covers underline/highlight style mutation, update-before-render behavior, and iteration over stored annotations. |
| Custom mark classes | `38d50b0`, `5d72a2b`, `d013ba7` | `src/annotations.js`, `src/managers/views/iframe.js`, `types/annotations.d.ts` | Extends `mark()` to accept caller-supplied ref/class names and styles through the annotation API. |
| Mark click dedupe | `6b2f93e`, `8e18360`, `62eb845` | `src/managers/views/iframe.js` | Removes duplicate `touchstart` handlers that cause mobile taps to fire mark callbacks twice. |
| Non-runtime/tooling drift | `536f680`, `8d00ada`, `6d50abb` | `package.json`, `package-lock.json`, `.babelrc.json`, `.eslintrc.js` | Packaging and lint churn should not be carried forward unless directly required by maintained-branch tests. |

## Maintained-branch test locks added here

- `test/navigation.js` locks nested-folder TOC resolution on a nav document under `/OPS/nav/`.
- `test/annotations.js` locks:
  - deferred annotation style updates before a view renders,
  - in-place underline style mutation after render,
  - `annotations.each()` returning live annotation objects,
  - custom mark refs/styles plus one-callback click behavior when both `touchstart` and `click` fire.
