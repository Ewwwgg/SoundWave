import { Ionicons } from '@expo/vector-icons';
import { useAuthActions, useConvexAuth } from '@convex-dev/auth/react';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToast } from '@/components/ToastProvider';
import { IconButton } from '@/components/ui/IconButton';
import { isExpectedAuthError, mapAuthError } from '@/features/auth/authErrors';
import {
  hasFormErrors,
  normalizeEmail,
  validateAuthForm,
  type AuthFormErrors,
  type AuthMode,
} from '@/features/auth/validation';
import { useTheme } from '@/theme/ThemeProvider';

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  error?: string;
  secure?: boolean;
  onToggleSecure?: () => void;
  keyboardType?: 'default' | 'email-address';
  autoComplete?: 'email' | 'password' | 'new-password' | 'off';
  textContentType?: 'emailAddress' | 'password' | 'newPassword' | 'none';
  disabled?: boolean;
};

function AuthField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secure = false,
  onToggleSecure,
  keyboardType = 'default',
  autoComplete = 'off',
  textContentType = 'none',
  disabled = false,
}: FieldProps) {
  const { colors } = useTheme();
  return (
    <View className="mb-4">
      <Text className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{label}</Text>
      <View
        className="flex-row items-center rounded-2xl border bg-surface px-4"
        style={{ borderColor: error ? colors.danger : colors.line }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          style={{ flex: 1, paddingVertical: 13, color: colors.ink, fontSize: 16 }}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry={secure}
          keyboardType={keyboardType}
          autoComplete={autoComplete}
          textContentType={textContentType}
          editable={!disabled}
          accessibilityLabel={label}
        />
        {onToggleSecure ? (
          <Pressable
            onPress={onToggleSecure}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={secure ? 'Показати пароль' : 'Приховати пароль'}
            className="p-1 active:opacity-70"
          >
            <Ionicons
              name={secure ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={colors.muted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text className="mt-1.5 text-xs text-danger">{error}</Text> : null}
    </View>
  );
}

export default function AuthScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { showToast } = useToast();
  const { signIn } = useAuthActions();
  const { isAuthenticated } = useConvexAuth();

  const [mode, setMode] = useState<AuthMode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<AuthFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/library');
    }
  }, [router]);

  const switchMode = useCallback((next: AuthMode) => {
    setMode(next);
    setErrors({});
    setSubmitError(null);
    setConfirmPassword('');
  }, []);

  const handleSubmit = useCallback(() => {
    if (pending) {
      return;
    }
    const nextErrors = validateAuthForm({ mode, email, password, confirmPassword });
    setErrors(nextErrors);
    setSubmitError(null);
    if (hasFormErrors(nextErrors)) {
      return;
    }
    setPending(true);
    void signIn('password', {
      email: normalizeEmail(email),
      password,
      flow: mode === 'signUp' ? 'signUp' : 'signIn',
    })
      .then(() => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
          () => undefined,
        );
        showToast(mode === 'signUp' ? 'Акаунт створено. Вітаємо!' : 'Вхід виконано');
        goBack();
      })
      .catch((error: unknown) => {
        setSubmitError(mapAuthError(error));
        if (isExpectedAuthError(error)) {
          // Ожидаемая ошибка (неверный пароль, нет аккаунта, валидация):
          // сообщение уже в форме, поэтому не открываем LogBox.
          console.log('Очікувана помилка авторизації', error);
        } else {
          console.error('Неочікувана помилка авторизації', error);
        }
      })
      .finally(() => {
        setPending(false);
      });
  }, [pending, mode, email, password, confirmPassword, signIn, showToast, goBack]);

  if (isAuthenticated) {
    return (
      <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center px-5 pt-2">
          <IconButton
            name="chevron-back"
            onPress={goBack}
            accessibilityLabel="Назад"
            variant="surface"
          />
          <Text className="ml-3 text-base font-semibold text-ink">Акаунт</Text>
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="checkmark-circle-outline" size={52} color={colors.success} />
          <Text className="mt-4 text-center text-xl font-bold text-ink">
            Ви вже увійшли в акаунт
          </Text>
          <Text className="mt-2 text-center text-sm text-muted">
            Улюблені випуски синхронізуються з вашим акаунтом.
          </Text>
          <Pressable
            onPress={goBack}
            className="mt-6 rounded-2xl bg-accent px-6 py-3 active:opacity-80"
          >
            <Text className="text-base font-semibold text-white">Повернутися</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center px-5 pt-2">
        <IconButton
          name="chevron-back"
          onPress={goBack}
          accessibilityLabel="Назад"
          variant="surface"
        />
        <Text className="ml-3 text-base font-semibold text-ink">Акаунт</Text>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 48 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text className="text-2xl font-bold text-ink">
            {mode === 'signUp' ? 'Реєстрація в SoundWave' : 'Вхід до SoundWave'}
          </Text>
          <Text className="mt-1.5 text-sm leading-5 text-muted">
            {mode === 'signUp'
              ? 'Створіть акаунт, щоб зберігати улюблені випуски на сервері.'
              : 'Увійдіть, щоб отримати доступ до улюблених випусків.'}
          </Text>

          <View className="mt-5 flex-row rounded-2xl border border-line bg-surface p-1">
            {(
              [
                { key: 'signIn', label: 'Вхід' },
                { key: 'signUp', label: 'Реєстрація' },
              ] as const
            ).map((item) => {
              const active = mode === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => switchMode(item.key)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  className={`flex-1 items-center rounded-xl py-2.5 active:opacity-80 ${
                    active ? 'bg-accent' : ''
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${active ? 'text-white' : 'text-muted'}`}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View className="mt-6">
            <AuthField
              label="Email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="you@example.com"
              error={errors.email}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              disabled={pending}
            />
            <AuthField
              label="Пароль"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder={mode === 'signUp' ? 'Щонайменше 8 символів' : 'Ваш пароль'}
              error={errors.password}
              secure={!showPassword}
              onToggleSecure={() => setShowPassword((value) => !value)}
              autoComplete={mode === 'signUp' ? 'new-password' : 'password'}
              textContentType={mode === 'signUp' ? 'newPassword' : 'password'}
              disabled={pending}
            />
            {mode === 'signUp' ? (
              <>
                <AuthField
                  label="Повторіть пароль"
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    if (errors.confirmPassword) {
                      setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                    }
                  }}
                  placeholder="Ще раз той самий пароль"
                  error={errors.confirmPassword}
                  secure={!showConfirm}
                  onToggleSecure={() => setShowConfirm((value) => !value)}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  disabled={pending}
                />
                <Text className="-mt-2 mb-4 text-xs text-muted">
                  Пароль: щонайменше 8 символів, літери та цифри, без пробілів на початку й у кінці.
                </Text>
              </>
            ) : null}

            {submitError ? (
              <View className="mb-4 rounded-2xl border border-danger/40 bg-danger/10 px-4 py-3">
                <Text className="text-sm text-danger">{submitError}</Text>
              </View>
            ) : null}

            <Pressable
              onPress={handleSubmit}
              disabled={pending}
              accessibilityRole="button"
              accessibilityLabel={mode === 'signUp' ? 'Зареєструватися' : 'Увійти'}
              className={`items-center rounded-2xl bg-accent py-4 active:opacity-80 ${
                pending ? 'opacity-70' : ''
              }`}
            >
              {pending ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-base font-semibold text-white">
                  {mode === 'signUp' ? 'Зареєструватися' : 'Увійти'}
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => switchMode(mode === 'signUp' ? 'signIn' : 'signUp')}
              className="mt-5 items-center py-2 active:opacity-70"
            >
              <Text className="text-sm text-muted">
                {mode === 'signUp' ? 'Вже є акаунт? ' : 'Немає акаунта? '}
                <Text className="font-semibold text-accentSoft">
                  {mode === 'signUp' ? 'Увійти' : 'Зареєструватися'}
                </Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}


