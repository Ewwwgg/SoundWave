export function mapAuthError(error: unknown): string {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : '';
  const message = rawMessage.toLowerCase();

  if (/invalidsecret|invalidaccountid|invalid credentials|uncaught error: invalidsecret/.test(message)) {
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
  if (/[\u0400-\u04FF]/.test(rawMessage)) {
    // Серверные сообщения валидации из convex/authValidation.ts (украинский).
    return rawMessage.replace(/^.*?Uncaught Error:\s*/i, '').trim();
  }
  return 'Не вдалося виконати дію. Перевірте з’єднання та спробуйте ще раз.';
}
