import {
  normalizeEmail,
  validateConfirmPassword,
  validateEmail,
  validatePassword,
} from '@convex/authValidation';

export type AuthMode = 'signIn' | 'signUp';

export type AuthFormValues = {
  mode: AuthMode;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthFormErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export function validateAuthForm(values: AuthFormValues): AuthFormErrors {
  const errors: AuthFormErrors = {};

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  const passwordError = validatePassword(values.password, values.mode);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (values.mode === 'signUp') {
    const confirmError = validateConfirmPassword(values.password, values.confirmPassword);
    if (confirmError) {
      errors.confirmPassword = confirmError;
    }
  }

  return errors;
}

export function hasFormErrors(errors: AuthFormErrors): boolean {
  return Object.values(errors).some((value) => value !== undefined);
}

export { normalizeEmail };
