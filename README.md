# Jest vs Rstest on many jsdom test files

`generate.js` writes React + MUI components and Testing Library test files that use `getByRole`,
`userEvent` and dialogs. Jest and Rstest run the same files with the same versions (React 19.3.1,
MUI 7.3.11, jsdom 30.1.0).

```sh
npm install
node generate.js 800 10   # test files, tests in each file
npm run test:jest
npm run test:rstest
```

The `Benchmark` workflow runs each runner with 1 and 20 tests per file, twice, in parallel jobs; the job summary has the times.

Wall time on an M4 Max, Node 26.13.0, 800 files, 10 tests each:

| Runner | Wall | User CPU | System CPU |
| --- | --- | --- | --- |
| Jest 30.5.2 | 103 s | 1116 s | 68 s |
| Rstest 1.0.0 | 100 s | 1242 s | 28 s |
