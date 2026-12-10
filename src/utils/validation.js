/**
 * Input validation helpers for the Library Management System.
 */

const ISBN_PATTERN = /^(?:\d{9}[\dXx]|\d{13})$/;

export function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ');
}

export function normalizeIsbn(isbn) {
  if (typeof isbn !== 'string') return '';
  return isbn.replace(/[-\s]/g, '').toUpperCase();
}

export function validateBookInput({ title, author, isbn, category }) {
  const errors = [];

  const cleanTitle = sanitizeText(title);
  const cleanAuthor = sanitizeText(author);
  const cleanIsbn = normalizeIsbn(isbn);
  const cleanCategory = sanitizeText(category) || 'General';

  if (!cleanTitle || cleanTitle.length < 2) {
    errors.push('Title must be at least 2 characters long.');
  } else if (cleanTitle.length > 120) {
    errors.push('Title must be 120 characters or fewer.');
  }

  if (!cleanAuthor || cleanAuthor.length < 2) {
    errors.push('Author must be at least 2 characters long.');
  } else if (cleanAuthor.length > 80) {
    errors.push('Author must be 80 characters or fewer.');
  }

  if (!cleanIsbn || !ISBN_PATTERN.test(cleanIsbn)) {
    errors.push('ISBN must be a valid 10-digit or 13-digit number.');
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      title: cleanTitle,
      author: cleanAuthor,
      isbn: cleanIsbn,
      category: cleanCategory,
    },
  };
}

export function validateBorrowerName(name) {
  const cleanName = sanitizeText(name);
  if (!cleanName || cleanName.length < 2) {
    return { valid: false, error: 'Borrower name must be at least 2 characters.', value: '' };
  }
  if (cleanName.length > 60) {
    return { valid: false, error: 'Borrower name must be 60 characters or fewer.', value: '' };
  }
  return { valid: true, error: null, value: cleanName };
}
