import { expect, rs } from '@rstest/core';
import * as matchers from '@testing-library/jest-dom/matchers';

expect.extend(matchers);
Object.assign(globalThis, { mockFn: rs.fn });

const timers: Partial<Pick<typeof globalThis, 'clearImmediate' | 'setImmediate'>> = globalThis;

delete timers.setImmediate;
delete timers.clearImmediate;
rs.useFakeTimers();
rs.useRealTimers();
