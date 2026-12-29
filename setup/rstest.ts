import { expect, rs } from '@rstest/core';
import * as matchers from '@testing-library/jest-dom/matchers';

expect.extend(matchers);
Object.assign(globalThis, { mockFn: rs.fn });
