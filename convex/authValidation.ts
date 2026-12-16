export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 72;
export const MAX_EMAIL_LENGTH = 254;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);
  if (normalized.length === 0) {
    return 'Введіть email';
  }
  if (normalized.length > MAX_EMAIL_LENGTH) {
    return 'Email занадто довгий';
  }
  if (!EMAIL_PATTERN.test(normalized)) {
    return 'Некоректна email-адреса';
  }
  return null;
}

export function validatePassword(
  password: string,
  mode: 'signIn' | 'signUp' = 'signUp',
): string | null {
  if (password.length === 0) {
    return 'Введіть пароль';
  }
  if (mode === 'signIn') {
    return null;
  }
  if (password !== password.trim()) {
    return 'Пароль не може починатися або закінчуватися пробілом';
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Пароль має містити щонайменше ${MIN_PASSWORD_LENGTH} символів`;
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Пароль має містити не більше ${MAX_PASSWORD_LENGTH} символів`;
  }
  if (!/[A-Za-zА-Яа-яІіЇїЄєҐґ]/.test(password) || !/\d/.test(password)) {
    return 'Пароль має містити літери та цифри';
  }
  return null;
}

export function validateConfirmPassword(password: string, confirmPassword: string): string | null {
  if (confirmPassword.length === 0) {
    return 'Повторіть пароль';
  }
  if (password !== confirmPassword) {
    return 'Паролі не співпадають';
  }
  return null;
}
