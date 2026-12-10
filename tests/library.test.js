import { describe, it, expect } from 'vitest';
import { loadAppConfig, DEFAULT_CONFIG } from '@config/appConfig';
import { validateBookInput, validateBorrowerName, normalizeIsbn } from '@utils/validation';
import {
  SEED_BOOKS,
  addBook,
  borrowBook,
  returnBook,
  removeBook,
  filterBooks,
  getStats,
  loadBooksFromStorage,
  saveBooksToStorage,
} from '@services/libraryService';

describe('appConfig (environment variables)', () => {
  it('uses defaults when env is empty', () => {
    const cfg = loadAppConfig({});
    expect(cfg).toEqual(DEFAULT_CONFIG);
  });

  it('reads valid environment overrides', () => {
    const cfg = loadAppConfig({
      VITE_APP_TITLE: 'City Library',
      VITE_APP_ENV: 'production',
      VITE_MAX_BORROW_LIMIT: '3',
      VITE_LOAN_DURATION_DAYS: '21',
      VITE_STORAGE_KEY: 'city_lib_v2',
      VITE_ENABLE_DEBUG_LOGS: 'true',
    });
    expect(cfg.appTitle).toBe('City Library');
    expect(cfg.appEnv).toBe('production');
    expect(cfg.maxBorrowLimit).toBe(3);
    expect(cfg.loanDurationDays).toBe(21);
    expect(cfg.storageKey).toBe('city_lib_v2');
    expect(cfg.enableDebugLogs).toBe(true);
  });

  it('falls back to defaults on invalid or out-of-range numeric env values', () => {
    const cfg = loadAppConfig({
      VITE_MAX_BORROW_LIMIT: '-5',
      VITE_LOAN_DURATION_DAYS: 'not-a-number',
    });
    expect(cfg.maxBorrowLimit).toBe(DEFAULT_CONFIG.maxBorrowLimit);
    expect(cfg.loanDurationDays).toBe(DEFAULT_CONFIG.loanDurationDays);
  });
});

describe('validation & edge cases', () => {
  it('normalizes hyphenated ISBN-13 and ISBN-10', () => {
    expect(normalizeIsbn('978-0-13-235088-4')).toBe('9780132350884');
    expect(normalizeIsbn('0-13-235088-x')).toBe('013235088X');
  });

  it('rejects empty or invalid book inputs', () => {
    const res = validateBookInput({ title: 'A', author: '', isbn: '123', category: '' });
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBe(3);
  });

  it('rejects overlong borrower names', () => {
    const res = validateBorrowerName('x'.repeat(61));
    expect(res.valid).toBe(false);
  });
});

describe('libraryService operations', () => {
  const testConfig = loadAppConfig({ VITE_MAX_BORROW_LIMIT: '2', VITE_LOAN_DURATION_DAYS: '10' });

  it('adds a valid book and prevents duplicate ISBNs', () => {
    const first = addBook([], {
      title: 'Clean Architecture',
      author: 'Robert C. Martin',
      isbn: '978-0-13-449416-6',
      category: 'Software',
    });
    expect(first.ok).toBe(true);
    expect(first.books).toHaveLength(1);

    const dup = addBook(first.books, {
      title: 'Clean Architecture',
      author: 'Robert C. Martin',
      isbn: '9780134494166',
    });
    expect(dup.ok).toBe(false);
    expect(dup.error).toContain('already exists');
  });

  it('enforces maxBorrowLimit per borrower and prevents double-borrowing', () => {
    let books = [...SEED_BOOKS];
    const b1 = borrowBook(books, 'bk-1', 'Priya', testConfig);
    expect(b1.ok).toBe(true);
    books = b1.books;

    // Double borrow same book
    const again = borrowBook(books, 'bk-1', 'Rahul', testConfig);
    expect(again.ok).toBe(false);

    // Second book for Priya (limit = 2)
    const b2 = borrowBook(books, 'bk-3', 'Priya', testConfig);
    expect(b2.ok).toBe(true);
    books = b2.books;

    // Add a 4th book and try a 3rd loan for Priya
    const added = addBook(books, {
      title: 'Refactoring',
      author: 'Martin Fowler',
      isbn: '9780134757599',
    });
    const b3 = borrowBook(added.books, added.book.id, 'Priya', testConfig);
    expect(b3.ok).toBe(false);
    expect(b3.error).toContain('max borrow limit');
  });

  it('returns and removes books, handling missing IDs', () => {
    const ret = returnBook(SEED_BOOKS, 'bk-2');
    expect(ret.ok).toBe(true);
    expect(ret.books.find((b) => b.id === 'bk-2').status).toBe('available');

    const retAgain = returnBook(ret.books, 'bk-2');
    expect(retAgain.ok).toBe(false);

    const remMissing = removeBook(SEED_BOOKS, 'does-not-exist');
    expect(remMissing.ok).toBe(false);
  });

  it('filters books by query and status and computes stats', () => {
    const available = filterBooks(SEED_BOOKS, { status: 'available' });
    expect(available).toHaveLength(2);

    const search = filterBooks(SEED_BOOKS, { query: 'kleppmann' });
    expect(search).toHaveLength(1);
    expect(search[0].id).toBe('bk-2');

    expect(getStats(SEED_BOOKS)).toEqual({ total: 3, available: 2, borrowed: 1 });
  });

  it('handles corrupted or unavailable localStorage gracefully', () => {
    const badStorage = {
      getItem: () => '{invalid-json',
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(loadBooksFromStorage('k', badStorage)).toEqual(SEED_BOOKS);
    expect(saveBooksToStorage('k', SEED_BOOKS, badStorage)).toBe(false);
  });
});
