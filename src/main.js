import '@styles/main.css';
import logoUrl from '@assets/logo.svg';
import { appConfig } from '@config/appConfig';
import {
  addBook,
  borrowBook,
  returnBook,
  removeBook,
  filterBooks,
  getStats,
  loadBooksFromStorage,
  saveBooksToStorage,
} from '@services/libraryService';

document.title = appConfig.appTitle;

let books = loadBooksFromStorage(appConfig.storageKey);
let searchQuery = '';
let statusFilter = 'all';
let feedbackMessage = null;

function setFeedback(text, type = 'info') {
  feedbackMessage = { text, type };
  render();
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function render() {
  const root = document.getElementById('app');
  if (!root) return;

  const stats = getStats(books);
  const visibleBooks = filterBooks(books, { query: searchQuery, status: statusFilter });

  root.innerHTML = `
    <header class="site-header">
      <div class="header-inner">
        <div class="brand">
          <img src="${logoUrl}" alt="Library Logo" class="brand-logo" width="40" height="40" />
          <div>
            <h1 class="brand-title">${escapeHtml(appConfig.appTitle)}</h1>
            <p class="brand-meta">
              Env: <span class="badge badge-env">${escapeHtml(appConfig.appEnv)}</span>
              · Max Loans: ${appConfig.maxBorrowLimit}
              · Loan: ${appConfig.loanDurationDays}d
            </p>
          </div>
        </div>
        <div class="stats-grid" aria-label="Library statistics">
          <div class="stat-card">
            <span class="stat-value">${stats.total}</span>
            <span class="stat-label">Total</span>
          </div>
          <div class="stat-card">
            <span class="stat-value">${stats.available}</span>
            <span class="stat-label">Available</span>
          </div>
          <div class="stat-card">
            <span class="stat-value">${stats.borrowed}</span>
            <span class="stat-label">Borrowed</span>
          </div>
        </div>
      </div>
    </header>

    <main class="main-layout">
      ${
        feedbackMessage
          ? `<div class="alert alert-${feedbackMessage.type}" role="status">${escapeHtml(
              feedbackMessage.text
            )}</div>`
          : ''
      }

      <section class="panel add-book-panel" aria-labelledby="add-book-heading">
        <h2 id="add-book-heading" class="panel-title">Add New Book</h2>
        <form id="add-book-form" class="book-form" novalidate>
          <div class="form-field">
            <label for="book-title">Title</label>
            <input id="book-title" name="title" type="text" required placeholder="e.g. Clean Architecture" />
          </div>
          <div class="form-field">
            <label for="book-author">Author</label>
            <input id="book-author" name="author" type="text" required placeholder="e.g. Robert C. Martin" />
          </div>
          <div class="form-field">
            <label for="book-isbn">ISBN (10 or 13 digits)</label>
            <input id="book-isbn" name="isbn" type="text" required placeholder="e.g. 9780134494166" />
          </div>
          <div class="form-field">
            <label for="book-category">Category</label>
            <input id="book-category" name="category" type="text" placeholder="e.g. Software" />
          </div>
          <button type="submit" class="btn btn-primary">Add Book</button>
        </form>
      </section>

      <section class="panel catalog-panel" aria-labelledby="catalog-heading">
        <div class="catalog-toolbar">
          <h2 id="catalog-heading" class="panel-title">Catalog (${visibleBooks.length})</h2>
          <div class="filter-controls">
            <input
              id="search-input"
              type="search"
              class="search-input"
              placeholder="Search title, author, ISBN..."
              value="${escapeHtml(searchQuery)}"
              aria-label="Search books"
            />
            <select id="status-filter" class="status-select" aria-label="Filter by status">
              <option value="all" ${statusFilter === 'all' ? 'selected' : ''}>All</option>
              <option value="available" ${statusFilter === 'available' ? 'selected' : ''}>Available</option>
              <option value="borrowed" ${statusFilter === 'borrowed' ? 'selected' : ''}>Borrowed</option>
            </select>
          </div>
        </div>

        ${
          visibleBooks.length === 0
            ? `<p class="empty-state">No books match your current filter.</p>`
            : `<ul class="book-grid">
                ${visibleBooks
                  .map(
                    (book) => `
                  <li class="book-card" data-id="${escapeHtml(book.id)}">
                    <div class="book-card-header">
                      <span class="badge badge-${book.status}">${book.status}</span>
                      <span class="book-category">${escapeHtml(book.category)}</span>
                    </div>
                    <h3 class="book-title">${escapeHtml(book.title)}</h3>
                    <p class="book-author">by ${escapeHtml(book.author)}</p>
                    <p class="book-isbn">ISBN: ${escapeHtml(book.isbn)}</p>
                    ${
                      book.status === 'borrowed'
                        ? `<p class="book-loan">Borrowed by <strong>${escapeHtml(
                            book.borrower
                          )}</strong> · Due ${escapeHtml(book.dueDate)}</p>`
                        : ''
                    }
                    <div class="book-actions">
                      ${
                        book.status === 'available'
                          ? `<button type="button" class="btn btn-secondary" data-action="borrow" data-id="${escapeHtml(
                              book.id
                            )}">Borrow</button>`
                          : `<button type="button" class="btn btn-secondary" data-action="return" data-id="${escapeHtml(
                              book.id
                            )}">Return</button>`
                      }
                      <button type="button" class="btn btn-danger" data-action="remove" data-id="${escapeHtml(
                        book.id
                      )}">Remove</button>
                    </div>
                  </li>`
                  )
                  .join('')}
              </ul>`
        }
      </section>
    </main>
  `;

  attachEvents();
}

function attachEvents() {
  const form = document.getElementById('add-book-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const result = addBook(books, {
      title: data.get('title'),
      author: data.get('author'),
      isbn: data.get('isbn'),
      category: data.get('category'),
    });

    if (!result.ok) {
      setFeedback(result.error, 'error');
      return;
    }

    books = result.books;
    saveBooksToStorage(appConfig.storageKey, books);
    setFeedback(`Added "${result.book.title}" to the catalog.`, 'success');
  });

  const searchInput = document.getElementById('search-input');
  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    render();
    const nextInput = document.getElementById('search-input');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(searchQuery.length, searchQuery.length);
    }
  });

  const statusSelect = document.getElementById('status-filter');
  statusSelect?.addEventListener('change', (e) => {
    statusFilter = e.target.value;
    render();
  });

  document.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');

      if (action === 'borrow') {
        const borrower = window.prompt('Enter borrower name:');
        if (borrower === null) return;
        const result = borrowBook(books, id, borrower, appConfig);
        if (!result.ok) {
          setFeedback(result.error, 'error');
          return;
        }
        books = result.books;
        saveBooksToStorage(appConfig.storageKey, books);
        setFeedback('Book borrowed successfully.', 'success');
      } else if (action === 'return') {
        const result = returnBook(books, id);
        if (!result.ok) {
          setFeedback(result.error, 'error');
          return;
        }
        books = result.books;
        saveBooksToStorage(appConfig.storageKey, books);
        setFeedback('Book returned to catalog.', 'success');
      } else if (action === 'remove') {
        const result = removeBook(books, id);
        if (!result.ok) {
          setFeedback(result.error, 'error');
          return;
        }
        books = result.books;
        saveBooksToStorage(appConfig.storageKey, books);
        setFeedback('Book removed from catalog.', 'info');
      }
    });
  });
}

render();
