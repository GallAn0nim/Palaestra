import { expect, test } from 'vitest';
import { formatRoutineHash, parseRoutineHash } from './routinesAddress';

test('reads the id from the address of the details', () => {
  expect(parseRoutineHash(formatRoutineHash('5b0c6f3e'))).toBe('5b0c6f3e');
});

test.each(['', '#/', '#/routines', '#/routines?other=1', '#/statistics?routine=5b0c6f3e'])(
  'finds no routine in "%s"',
  (hash) => {
    expect(parseRoutineHash(hash)).toBeUndefined();
  },
);
