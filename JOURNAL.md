# JOURNAL.md — SoundWave

## 16.12.2026 — Старт проекта, анализ требований и совместимости

### Что сделано
- Прочитаны `docs/spec.md` и `docs/course.md` (перенесены из корня в `docs/`).
- Проверены доступные версии пакетов в npm и официальная документация.
- Создан git-репозиторий (`main`), добавлен `.gitignore` без секретов.
- Составлен `REQUIREMENTS.md` — чек-лист всех требований, критериев и бонусов.

### Проверка совместимости (по официальной документации и npm)
- **Expo SDK 58** — актуальный стабильный SDK: `expo@58.1.3`, `expo-router@~58.1.0`, React Native `0.88.2`, React `19.3.0`. Expo Go поддерживает актуальный SDK.
- **expo-audio** — рекомендованная версия `~58.0.12`, на странице документации отмечено «Included in Expo Go». Поддерживает `useAudioPlayer`, `useAudioPlayerStatus`, `setAudioModeAsync`, seek, фоновое воспроизведение (плагин `expo-audio` с `enableBackgroundPlayback`).
- **react-native-reanimated** — рекомендованная Expo версия `4.7.1` + `react-native-worklets 0.13.0`, «Included in Expo Go», дополнительная настройка Babel не требуется (плагин уже в `babel-preset-expo`).
- **react-native-gesture-handler** — рекомендованная Expo версия `~3.3.0`, «Included in Expo Go».
- **NativeWind** — стабильная версия `4.2.7` (Tailwind CSS v3). В документации указано, что 4.2.7 добавляет поддержку Expo SDK 57; совместимость с SDK 58/RN 0.88 проверяется фактически командой `npx expo export --platform ios` после установки.
- **Convex** — `convex@1.51.2`, React Native клиент через `ConvexProvider`; локальные деплои доступны анонимно (`npx convex dev --local`), для облачного деплоя (нужен для iPhone) требуется вход в аккаунт Convex — это действие пользователя, запросим на этапе бэкенда.

### Решения
- Каркас создан из официального шаблона `expo-template-default@58.0.39` (скачан через `npm pack`, т.к. `create-expo-app` завис на скачивании шаблона).
- Git-идентичность для локального репозитория: GitHub-аккаунт пользователя `Ewwwgg` (noreply email из `gh api user`), без подделки дат.
- Отключён React Compiler в `app.json` (эксперимент) для снижения риска конфликтов с Reanimated worklets; `typedRoutes` оставлен.
- Планируемый порядок работ: MVP → 4 анимации/жеста → бонусы → README/проверки.

### Проверки
- `git init`, `git config` — выполнено.
- Проверки `tsc`/`expo-doctor`/`expo export` будут выполнены после установки зависимостей.
