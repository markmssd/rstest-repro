# One `rs.mock` of a barrel module slows down the build of every test file

A test file that imports one export from a `"sideEffects": false` barrel normally gets only that
module. When a single test file mocks the barrel with `rs.mock`, every test file that imports it
gets the whole barrel: Rstest moves all re-exported modules into one shared chunk, and every entry
loads it. The build time grows with the number of importing test files times the barrel size.

`generate.js` writes a local `icons` package (3000 modules, `"sideEffects": false`) and 1000 test
files that each import `Icon1` from it. Only `tests/spec-0.test.js` changes between modes.

```sh
npm install
node generate.js none && npm test   # build: 0.2 s
node generate.js mock && npm test   # build: 5.0 s, from one rs.mock in spec-0
```

`node generate.js <mode> [specs] [icons] [mocking specs]` changes the sizes. Build times from the
summary (`durationMs.build`), Rstest 1.0.0, Node 26.13.0:

| Mode in `spec-0` | Test files | Barrel modules | Build |
| --- | --- | --- | --- |
| `none` | 1000 | 3000 | 215 ms |
| `rs.requireActual('icons')` (`actual`) | 1000 | 3000 | 341 ms |
| `rs.mock('icons', factory)` (`mock`) | 1000 | 3000 | 5027 ms |
| `rs.mock` + `...rs.requireActual('icons')` (`mock-actual`) | 1000 | 3000 | 5127 ms |
| `none` | 500 | 3000 | 141 ms |
| `mock` | 500 | 3000 | 1328 ms |
| `none` | 1000 | 300 | 224 ms |
| `mock` | 1000 | 300 | 628 ms |

With `DEBUG=rstest` (100 test files), `tests_spec-5~test~js.mjs` does not mock anything:

- `none`: it contains `icon-1.js` only, and no barrel chunk is emitted.
- `mock`: it loads `packages_icons_index_js.mjs` (1.36 MB, all 3000 icons).

In a real project with 6244 test files, 22 files mock `@phosphor-icons/react` (3024 modules) this
way. Those mocks add about 6.7 s to the build of the whole suite, but only 0.14 s when the 22 files
run alone.
