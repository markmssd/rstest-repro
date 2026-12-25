# Rstest reproductions

Each reproduction lives on its own branch:

- [`development-builds`](https://github.com/markmssd/rstest-repro/tree/development-builds): jsdom tests resolve the `development` export condition, unlike Jest
- [`describe-function-name`](https://github.com/markmssd/rstest-repro/tree/describe-function-name): `describe(fn)` crashes the worker or hangs, unlike Jest
- [`eager-matcher-message`](https://github.com/markmssd/rstest-repro/tree/eager-matcher-message): passing `toHaveBeenCalledWith` and `toContain` inspect their arguments, unlike Jest
- [`top-level-await-dependency`](https://github.com/markmssd/rstest-repro/tree/top-level-await-dependency): `rs.requireActual` and mock factories lose the exports of a dependency with top-level await
- [`mock-with-require`](https://github.com/markmssd/rstest-repro/tree/mock-with-require): `rs.mock` + `require()` crashes with a missing webpack runtime helper
- [`restore-mocks`](https://github.com/markmssd/rstest-repro/tree/restore-mocks): `restoreMocks` wipes `mockReturnValue`, unlike Jest 30 and Vitest 4+
- [`spy-on-mocked-module`](https://github.com/markmssd/rstest-repro/tree/spy-on-mocked-module): `rs.spyOn` throws on exports of a factory-mocked module since 0.12.3
- [`after-each-order`](https://github.com/markmssd/rstest-repro/tree/after-each-order): `afterEach` hooks run last-declared first, unlike Jest, with no option like Vitest's `sequence.hooks`
- [`mock-module-side-effects`](https://github.com/markmssd/rstest-repro/tree/mock-module-side-effects): a module that only calls `rs.mock` is dropped under `"sideEffects": false`
- [`fn-reads-return-value`](https://github.com/markmssd/rstest-repro/tree/fn-reads-return-value): `rs.fn()` reads `Symbol.toStringTag` on its return value, unlike Jest and Vitest, which breaks proxy-tracked results like `useQuery`
- [`mock-build-cost`](https://github.com/markmssd/rstest-repro/tree/mock-build-cost): one `rs.mock` of a `"sideEffects": false` barrel makes every test file that imports it load the whole barrel, which slows down the build
