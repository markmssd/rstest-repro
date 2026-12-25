# `rs.fn()` reads properties of the value it returns

To fill `mock.settledResults`, Rstest checks whether each return value is a promise with
`Object.prototype.toString.call(value)`, which reads `value[Symbol.toStringTag]`. Jest and Vitest
read nothing.

That read is visible to a `Proxy`. TanStack Query's `useQuery` returns a proxy that tracks which
properties a component reads, and only notifies the component when a tracked property changes. So
with `useQuery: rs.fn(actual.useQuery)`, the only tracked property is `Symbol.toStringTag`, and the
component never renders the query's later results.

```sh
npm install
npm test            # Rstest 1.0.0: test 1 fails, reads [Symbol(Symbol.toStringTag)]
npm run test:jest   # Jest 30: test 1 passes, test 2 skipped (no mock.settledResults)
npm run test:vitest # Vitest 5: all pass
```

`util.types.isPromise(value)` detects promises from other realms, like `toString` does, without
reading any property.
