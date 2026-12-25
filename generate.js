import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

const MODES = {
  none: '',
  actual: "const actual = rs.requireActual('icons');\n",
  mock: "rs.mock('icons', () => ({ Icon1: () => 'mocked' }));\n",
  'mock-actual':
    "rs.mock('icons', () => ({ ...rs.requireActual('icons'), Icon1: () => 'mocked' }));\n",
};

const [mode = 'mock-actual', specCount = '1000', iconCount = '3000', mockingSpecs = '1'] =
  process.argv.slice(2);

if (!(mode in MODES)) {
  throw new Error(
    `Usage: node generate.js <${Object.keys(MODES).join('|')}> [specs] [icons] [mocking specs]`,
  );
}

rmSync('packages', { recursive: true, force: true });
rmSync('tests', { recursive: true, force: true });
mkdirSync('packages/icons', { recursive: true });
mkdirSync('tests');

writeFileSync(
  'packages/icons/package.json',
  `${JSON.stringify({ name: 'icons', type: 'module', sideEffects: false, main: 'index.js' }, null, 2)}\n`,
);
const icons = Array.from({ length: Number(iconCount) }, (_, i) => i);
icons.forEach((i) => writeFileSync(`packages/icons/icon-${i}.js`, `export const Icon${i} = () => 'icon ${i}';\n`));
writeFileSync(
  'packages/icons/index.js',
  icons.map((i) => `export { Icon${i} } from './icon-${i}.js';`).join('\n') + '\n',
);

for (let i = 0; i < Number(specCount); i++) {
  const specMode = i < Number(mockingSpecs) ? mode : 'none';
  const expected = specMode.startsWith('mock') ? 'mocked' : 'icon 1';
  writeFileSync(
    `tests/spec-${i}.test.js`,
    `import { Icon1 } from 'icons';

${MODES[specMode]}
test('spec ${i}', () => {
  expect(Icon1()).toBe('${expected}');
});
`,
  );
}

console.log(`${mode} in ${mockingSpecs} of ${specCount} specs, ${iconCount} icons`);
