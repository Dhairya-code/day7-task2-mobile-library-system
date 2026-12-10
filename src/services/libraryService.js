import { validateBookInput, validateBorrowerName, sanitizeText } from '@utils/validation';

export const SEED_BOOKS = [
  {
    id: 'bk-1',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    category: 'Software',
    status: 'available',
    borrower: null,
    dueDate: null,
  },
  {
    id: 'bk-2',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    isbn: '9781449373320',
    category: 'Systems',
    status: 'borrowed',
    borrower: 'Aarav Mehta',
    dueDate: '2026-12-20',
  },
  {
    id: 'bk-3',
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt',
    isbn: '9780135957059',
    category: 'Software',
    status: 'available',
    borrower: null,
    dueDate: null,
  },
];

export function computeDueDate(loanDurationDays, fromDate = new Date()) {
  const due = new Date(fromDate);
  due.setDate(due.getDate() + loanDurationDays);
  return due.toISOString().slice(0, 10);
}

export function addBook(books, input) {
  const check = validateBookInput(input);
  if (!check.valid) {
    return { ok: false, error: check.errors[0], books };
  }

  const duplicate = books.some((b) => b.isbn === check.data.isbn);
  if (duplicate) {
    return { ok: false, error: `A book with ISBN ${check.data.isbn} already exists.`, books };
  }

  const newBook = {
    id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...check.data,
    status: 'available',
    borrower: null,
    dueDate: null,
  };

  return { ok: true, error: null, books: [newBook, ...books], book: newBook };
}

export function borrowBook(books, bookId, borrowerName, config) {
  const nameCheck = validateBorrowerName(borrowerName);
  if (!nameCheck.valid) {
    return { ok: false, error: nameCheck.error, books };
  }

  const target = books.find((b) => b.id === bookId);
  if (!target) {
    return { ok: false, error: 'Book not found.', books };
  }
  if (target.status === 'borrowed') {
    return { ok: false, error: `"${target.title}" is already borrowed.`, books };
  }

  const activeLoansForBorrower = books.filter(
    (b) => b.status === 'borrowed' && b.borrower?.toLowerCase() === nameCheck.value.toLowerCase()
  ).length;

  if (activeLoansForBorrower >= config.maxBorrowLimit) {
    return {
      ok: false,
      error: `${nameCheck.value} has reached the max borrow limit (${config.maxBorrowLimit}).`,
      books,
    };
  }

  const dueDate = computeDueDate(config.loanDurationDays);
  const updated = books.map((b) =>
    b.id === bookId ? { ...b, status: 'borrowed', borrower: nameCheck.value, dueDate } : b
  );

  return { ok: true, error: null, books: updated };
}

export function returnBook(books, bookId) {
  const target = books.find((b) => b.id === bookId);
  if (!target) {
    return { ok: false, error: 'Book not found.', books };
  }
  if (target.status === 'available') {
    return { ok: false, error: `"${target.title}" is already available.`, books };
  }

  const updated = books.map((b) =>
    b.id === bookId ? { ...b, status: 'available', borrower: null, dueDate: null } : b
  );
  return { ok: true, error: null, books: updated };
}

export function removeBook(books, bookId) {
  const target = books.find((b) => b.id === bookId);
  if (!target) {
    return { ok: false, error: 'Book not found.', books };
  }
  return { ok: true, error: null, books: books.filter((b) => b.id !== bookId) };
}

export function filterBooks(books, { query = '', status = 'all' } = {}) {
  const q = sanitizeText(query).toLowerCase();
  return books.filter((book) => {
    const matchesStatus = status === 'all' || book.status === status;
    if (!matchesStatus) return false;
    if (!q) return true;
    return (
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q) ||
      book.isbn.toLowerCase().includes(q) ||
      book.category.toLowerCase().includes(q)
    );
  });
}

export function getStats(books) {
  const total = books.length;
  const borrowed = books.filter((b) => b.status === 'borrowed').length;
  const available = total - borrowed;
  return { total, available, borrowed };
}

export function loadBooksFromStorage(storageKey, storage = globalThis.localStorage) {
  try {
    if (!storage) return [...SEED_BOOKS];
    const raw = storage.getItem(storageKey);
    if (!raw) return [...SEED_BOOKS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...SEED_BOOKS];
  } catch {
    return [...SEED_BOOKS];
  }
}

export function saveBooksToStorage(storageKey, books, storage = globalThis.localStorage) {
  try {
    if (!storage) return false;
    storage.setItem(storageKey, JSON.stringify(books));
    return true;
  } catch {
    return false;
  }
}
