import { Password } from '@convex-dev/auth/providers/Password';
import { convexAuth } from '@convex-dev/auth/server';
import { normalizeEmail, validateEmail, validatePassword } from './authValidation';

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Password({
      profile(params) {
        const rawEmail = typeof params.email === 'string' ? params.email : '';
        const email = normalizeEmail(rawEmail);
        const emailError = validateEmail(email);
        if (emailError) {
          throw new Error(emailError);
        }
        return { email };
      },
      validatePasswordRequirements(password) {
        const passwordError = validatePassword(password, 'signUp');
        if (passwordError) {
          throw new Error(passwordError);
        }
      },
    }),
  ],
});
