import { AppService } from './app.service';

describe('Test Sum() method', () => {
  let appService: AppService;

  beforeEach(() => {
    appService = new AppService();
  });

  const cases = [
    { a: 5, b: 10, result: 15 },
    { a: 1, b: 2, result: 3 },
    { a: 10, b: 20, result: 30 },
    { a: 7, b: 8, result: 15 },
    { a: 15, b: 25, result: 40 },
    { a: 3, b: 6, result: 9 },
    { a: 12, b: 18, result: 30 },
    { a: 20, b: 30, result: 50 },
    { a: 4, b: 9, result: 13 },
    { a: 11, b: 14, result: 25 },

    { a: 2, b: 5, result: 7 },
    { a: 13, b: 17, result: 30 },
    { a: 25, b: 35, result: 60 },
    { a: 6, b: 19, result: 25 },
    { a: 9, b: 21, result: 30 },
    { a: 16, b: 24, result: 40 },
    { a: 30, b: 45, result: 75 },
    { a: 8, b: 12, result: 20 },
    { a: 14, b: 16, result: 30 },
    { a: 22, b: 28, result: 50 },

    { a: 0, b: 10, result: 10 },
    { a: 10, b: 0, result: 10 },
    { a: 0, b: 0, result: 0 },
    { a: 1, b: 99, result: 100 },
    { a: 50, b: 50, result: 100 },
    { a: 100, b: 200, result: 300 },
    { a: 33, b: 44, result: 77 },
    { a: 27, b: 13, result: 40 },
    { a: 19, b: 31, result: 50 },
    { a: 42, b: 58, result: 100 },

    { a: 101, b: 99, result: 200 },
    { a: 150, b: 250, result: 400 },
    { a: 75, b: 125, result: 200 },
    { a: 64, b: 36, result: 100 },
    { a: 48, b: 52, result: 100 },
    { a: 123, b: 456, result: 579 },
    { a: 200, b: 300, result: 500 },
    { a: 17, b: 23, result: 40 },
    { a: 29, b: 71, result: 100 },
    { a: 88, b: 12, result: 100 },

    { a: -5, b: 10, result: 5 },
    { a: 10, b: -5, result: 5 },
    { a: -10, b: -20, result: -30 },
    { a: -7, b: 15, result: 8 },
    { a: 25, b: -10, result: 15 },
    { a: -15, b: -5, result: -20 },
    { a: -100, b: 50, result: -50 },
    { a: 75, b: -25, result: 50 },
    { a: -30, b: 30, result: 0 },
    { a: -42, b: -58, result: -100 },
  ];

  test.each(cases)('sum $a + $b = $result', ({ a, b, result }) => {
    expect(appService.sum(a, b)).toBe(result);
  });
});
