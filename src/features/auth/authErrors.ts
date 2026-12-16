const AUTH_ERROR_CODE_PATTERN =
  /invalidsecret|invalidaccountid|invalid credentials|accountalreadyexists|toomanyfailedattempts|too many failed attempts|account .* already exists|missing `?(password|email|flow)/i;
const AUTH_ACTION_PATTERN = /\[CONVEX A\(auth:/i;
const CONVEX_FUNCTION_PATTERN = /\[CONVEX [A-Z]+\(/i;
const CYRILLIC_PATTERN = /[\u0400-\u04FF]/;

export function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const value = (error as { message?: unknown }).message;
    if (typeof value === 'string') {
      return value;
    }
  }
  return '';
}

function stripConvexErrorWrapper(rawMessage: string): string {
  return rawMessage
    .replace(/^[\s\S]*?Server Error:?\s*/i, '')
    .replace(/^.*?Uncaught Error:\s*/i, '')
    .replace(/\s*\n\s*Called by client[\s\S]*$/i, '')
    .trim();
}

/**
 * Ожидаемые ошибки входа/регистрации: неверный email или пароль, дубликат
 * аккаунта, лимит попыток и серверная валидация Convex Auth. Их показываем
 * пользователю в форме и не выводим в LogBox.
 */
export function isExpectedAuthError(error: unknown): boolean {
  const message = extractErrorMessage(error);
  if (!message) {
    return false;
  }
  if (AUTH_ERROR_CODE_PATTERN.test(message)) {
    return true;
  }
  if (!CYRILLIC_PATTERN.test(message)) {
    return false;
  }
  // Украинские тексты возвращает только серверная валидация auth:signIn
  // (convex/authValidation.ts); ошибки остальных Convex-функций не скрываем.
  return AUTH_ACTION_PATTERN.test(message) || !CONVEX_FUNCTION_PATTERN.test(message);
}

export function mapAuthError(error: unknown): string {
  const rawMessage = extractErrorMessage(error);
  const message = rawMessage.toLowerCase();

  if (/invalidsecret|invalidaccountid|invalid credentials/.test(message)) {
    return 'Невірний email або пароль';
  }
  if (/already exists|accountalreadyexists/.test(message)) {
    return 'Акаунт з таким email уже існує. Спробуйте увійти.';
  }
  if (/toomanyfailedattempts|too many|rate.?limit/.test(message)) {
    return 'Забагато спроб. Спробуйте трохи пізніше.';
  }
  if (/missing `?password|missing `?email/.test(message)) {
    return 'Заповніть усі обов’язкові поля';
  }
  if (CYRILLIC_PATTERN.test(rawMessage)) {
    // Серверные сообщения валидации из convex/authValidation.ts (украинский).
    return stripConvexErrorWrapper(rawMessage);
  }
  return 'Не вдалося виконати дію. Перевірте з’єднання та спробуйте ще раз.';
}
