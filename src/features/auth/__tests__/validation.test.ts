/// <reference types="jest" />
import {
  normalizeEmail,
  validateConfirmPassword,
  validateEmail,
  validatePassword,
} from '@convex/authValidation';
import { isExpectedAuthError, mapAuthError } from '../authErrors';
import { hasFormErrors, validateAuthForm } from '../validation';

describe('validateEmail', () => {
  it('нормалізує email і приймає коректні адреси', () => {
    expect(normalizeEmail('  User@Example.COM ')).toBe('user@example.com');
    expect(validateEmail('user@example.com')).toBeNull();
    expect(validateEmail('  QA+tag@soundwave.test ')).toBeNull();
  });

  it('відхиляє порожній і некоректний email', () => {
    expect(validateEmail('')).toBe('Введіть email');
    expect(validateEmail('   ')).toBe('Введіть email');
    expect(validateEmail('not-an-email')).toBe('Некоректна email-адреса');
    expect(validateEmail('user@domain')).toBe('Некоректна email-адреса');
    expect(validateEmail('user @example.com')).toBe('Некоректна email-адреса');
  });

  it('відхиляє занадто довгий email', () => {
    expect(validateEmail(`${'a'.repeat(250)}@example.com`)).toBe('Email занадто довгий');
  });
});

describe('validatePassword', () => {
  it('для реєстрації вимагає мінімум 8 символів, літери та цифри', () => {
    expect(validatePassword('Soundwave123', 'signUp')).toBeNull();
    expect(validatePassword('short1', 'signUp')).toBe('Пароль має містити щонайменше 8 символів');
    expect(validatePassword('soundwave', 'signUp')).toBe('Пароль має містити літери та цифри');
    expect(validatePassword('12345678', 'signUp')).toBe('Пароль має містити літери та цифри');
    expect(validatePassword(' Soundwave123', 'signUp')).toBe(
      'Пароль не може починатися або закінчуватися пробілом',
    );
    expect(validatePassword('Soundwave123 ', 'signUp')).toBe(
      'Пароль не може починатися або закінчуватися пробілом',
    );
    expect(validatePassword(`A1${'a'.repeat(80)}`, 'signUp')).toBe(
      'Пароль має містити не більше 72 символів',
    );
    expect(validatePassword('', 'signUp')).toBe('Введіть пароль');
  });

  it('для входу перевіряє лише непорожній пароль', () => {
    expect(validatePassword('any', 'signIn')).toBeNull();
    expect(validatePassword('', 'signIn')).toBe('Введіть пароль');
  });
});

describe('validateConfirmPassword', () => {
  it('перевіряє співпадіння паролів', () => {
    expect(validateConfirmPassword('Soundwave123', 'Soundwave123')).toBeNull();
    expect(validateConfirmPassword('Soundwave123', '')).toBe('Повторіть пароль');
    expect(validateConfirmPassword('Soundwave123', 'Soundwave124')).toBe('Паролі не співпадають');
  });
});

describe('validateAuthForm', () => {
  it('повертає помилки для порожньої форми входу', () => {
    const errors = validateAuthForm({
      mode: 'signIn',
      email: '',
      password: '',
      confirmPassword: '',
    });
    expect(errors.email).toBe('Введіть email');
    expect(errors.password).toBe('Введіть пароль');
    expect(errors.confirmPassword).toBeUndefined();
    expect(hasFormErrors(errors)).toBe(true);
  });

  it('перевіряє підтвердження пароля лише при реєстрації', () => {
    const errors = validateAuthForm({
      mode: 'signUp',
      email: 'user@example.com',
      password: 'Soundwave123',
      confirmPassword: 'Different123',
    });
    expect(errors.confirmPassword).toBe('Паролі не співпадають');
    expect(hasFormErrors(errors)).toBe(true);
  });

  it('приймає коректну форму реєстрації', () => {
    const errors = validateAuthForm({
      mode: 'signUp',
      email: 'user@example.com',
      password: 'Soundwave123',
      confirmPassword: 'Soundwave123',
    });
    expect(errors).toEqual({});
    expect(hasFormErrors(errors)).toBe(false);
  });
});

describe('mapAuthError', () => {
  it('перекладає помилки Convex Auth українською', () => {
    expect(mapAuthError(new Error('Uncaught Error: InvalidSecret'))).toBe(
      'Невірний email або пароль',
    );
    expect(mapAuthError(new Error('InvalidAccountId'))).toBe('Невірний email або пароль');
    expect(mapAuthError(new Error('Account user@example.com already exists'))).toBe(
      'Акаунт з таким email уже існує. Спробуйте увійти.',
    );
    expect(mapAuthError(new Error('TooManyFailedAttempts'))).toBe(
      'Забагато спроб. Спробуйте трохи пізніше.',
    );
    expect(mapAuthError(new Error('Uncaught Error: Некоректна email-адреса'))).toBe(
      'Некоректна email-адреса',
    );
    expect(
      mapAuthError(
        new Error(
          '[CONVEX A(auth:signIn)] Server Error: Пароль має містити щонайменше 8 символів\n  Called by client',
        ),
      ),
    ).toBe('Пароль має містити щонайменше 8 символів');
    expect(
      mapAuthError(
        new Error('[CONVEX A(auth:signIn)] Server Error: InvalidAccountId\n  Called by client'),
      ),
    ).toBe('Невірний email або пароль');
    expect(
      mapAuthError(
        new Error(
          '[Request ID: 123] Server Error\nUncaught Error: Некоректна email-адреса\n',
        ),
      ),
    ).toBe('Некоректна email-адреса');
    expect(mapAuthError(new Error('Network request failed'))).toBe(
      'Не вдалося виконати дію. Перевірте з’єднання та спробуйте ще раз.',
    );
    expect(mapAuthError('request failed')).toBe(
      'Не вдалося виконати дію. Перевірте з’єднання та спробуйте ще раз.',
    );
  });
});

describe('isExpectedAuthError', () => {
  it('розпізнає очікувані помилки входу та реєстрації', () => {
    expect(
      isExpectedAuthError(
        new Error('[CONVEX A(auth:signIn)] Server Error: InvalidAccountId\n  Called by client'),
      ),
    ).toBe(true);
    expect(
      isExpectedAuthError(
        new Error('[CONVEX A(auth:signIn)] Server Error: InvalidSecret\n  Called by client'),
      ),
    ).toBe(true);
    expect(isExpectedAuthError(new Error('Account user@example.com already exists'))).toBe(true);
    expect(isExpectedAuthError(new Error('TooManyFailedAttempts'))).toBe(true);
    expect(
      isExpectedAuthError(
        '[CONVEX A(auth:signIn)] Server Error: Пароль має містити щонайменше 8 символів',
      ),
    ).toBe(true);
    expect(isExpectedAuthError(new Error('Uncaught Error: Некоректна email-адреса'))).toBe(true);
  });

  it('не приховує інші помилки', () => {
    expect(isExpectedAuthError(new Error('Network request failed'))).toBe(false);
    expect(
      isExpectedAuthError(
        new Error('[CONVEX M(favorites:toggle)] Server Error: Потрібно увійти в акаунт'),
      ),
    ).toBe(false);
    expect(
      isExpectedAuthError(new Error('[CONVEX Q(shows:home)] Server Error: Database unavailable')),
    ).toBe(false);
    expect(isExpectedAuthError(null)).toBe(false);
    expect(isExpectedAuthError('')).toBe(false);
  });
});
