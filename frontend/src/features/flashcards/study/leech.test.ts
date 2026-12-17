import { isLeechWarning } from './leech';

describe('isLeechWarning', () => {
  it('warns at the threshold and then every half threshold', () => {
    const warned = Array.from({ length: 21 }, (_, lapses) => lapses).filter(isLeechWarning);
    expect(warned).toEqual([8, 12, 16, 20]);
  });
});
