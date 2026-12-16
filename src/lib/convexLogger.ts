import { extractErrorMessage, isExpectedAuthError } from '@/features/auth/authErrors';

export type ConvexLogger = {
  logVerbose(...args: unknown[]): void;
  log(...args: unknown[]): void;
  warn(...args: unknown[]): void;
  error(...args: unknown[]): void;
};

function isExpectedAuthLog(args: unknown[]): boolean {
  const text = args
    .map((arg) => extractErrorMessage(arg))
    .filter((part) => part.length > 0)
    .join('\n');
  if (!text) {
    return false;
  }
  return isExpectedAuthError(text);
}

export function createConvexLogger({ verbose = false }: { verbose?: boolean } = {}): ConvexLogger {
  return {
    logVerbose(...args) {
      if (verbose) {
        console.debug(...args);
      }
    },
    log(...args) {
      console.log(...args);
    },
    warn(...args) {
      console.warn(...args);
    },
    error(...args) {
      if (isExpectedAuthLog(args)) {
        // Ожидаемые ошибки входа/регистрации уже показываются в форме.
        // Пишем их в консоль через console.log, чтобы не открывать LogBox.
        console.log(...args);
        return;
      }
      console.error(...args);
    },
  };
}

export const convexLogger = createConvexLogger();
