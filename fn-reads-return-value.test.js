const mocker = globalThis.rs ?? globalThis.vi ?? jest;
const itWithSettledResults = typeof jest === 'undefined' ? it : it.skip;

const trackReads = (target, reads) =>
  new Proxy(target, {
    get: (object, key, receiver) => {
      reads.push(key);
      return Reflect.get(object, key, receiver);
    },
  });

it('1. does not read properties of the value a mock function returns', () => {
  const reads = [];
  const fn = mocker.fn(() => trackReads({ status: 'pending' }, reads));

  fn();

  expect(reads).toEqual([]);
});

itWithSettledResults('2. records a returned promise as settled', async () => {
  const fn = mocker.fn(async () => 'value');

  await fn();

  expect(fn.mock.settledResults).toEqual([{ type: 'fulfilled', value: 'value' }]);
});
