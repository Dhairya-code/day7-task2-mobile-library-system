/**
 * Application configuration loaded from Vite environment variables.
 * Accepts an optional env object so unit tests can inject custom values.
 */
export const DEFAULT_CONFIG = Object.freeze({
  appTitle: 'Library Management System',
  appEnv: 'development',
  maxBorrowLimit: 5,
  loanDurationDays: 14,
  storageKey: 'lms_books_v1',
  enableDebugLogs: false,
});

function parsePositiveInt(value, fallback, min = 1, max = 365) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < min || parsed > max) {
    return fallback;
  }
  return parsed;
}

export function loadAppConfig(env = import.meta.env ?? {}) {
  const appTitle =
    typeof env.VITE_APP_TITLE === 'string' && env.VITE_APP_TITLE.trim()
      ? env.VITE_APP_TITLE.trim()
      : DEFAULT_CONFIG.appTitle;

  const appEnv =
    typeof env.VITE_APP_ENV === 'string' && env.VITE_APP_ENV.trim()
      ? env.VITE_APP_ENV.trim()
      : DEFAULT_CONFIG.appEnv;

  const storageKey =
    typeof env.VITE_STORAGE_KEY === 'string' && env.VITE_STORAGE_KEY.trim()
      ? env.VITE_STORAGE_KEY.trim()
      : DEFAULT_CONFIG.storageKey;

  const maxBorrowLimit = parsePositiveInt(
    env.VITE_MAX_BORROW_LIMIT,
    DEFAULT_CONFIG.maxBorrowLimit,
    1,
    50
  );

  const loanDurationDays = parsePositiveInt(
    env.VITE_LOAN_DURATION_DAYS,
    DEFAULT_CONFIG.loanDurationDays,
    1,
    365
  );

  const enableDebugLogs =
    env.VITE_ENABLE_DEBUG_LOGS === 'true' || env.VITE_ENABLE_DEBUG_LOGS === true;

  return Object.freeze({
    appTitle,
    appEnv,
    maxBorrowLimit,
    loanDurationDays,
    storageKey,
    enableDebugLogs,
  });
}

export const appConfig = loadAppConfig();
