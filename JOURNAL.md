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
- Установлены зависимости: Expo SDK 58, expo-router 58, Reanimated 4.7.1 + worklets, Gesture Handler 3.3.x, expo-audio 58.0.12, expo-haptics, expo-linear-gradient, expo-file-system, expo-image-manipulator, expo-image, @react-native-async-storage/async-storage 2.2.0, @expo/vector-icons, expo-asset, expo-crypto, convex 1.51.2, nativewind 4.2.7, tailwindcss 3.4.19, fast-png.
- **Проблема:** `npx expo install` для 9 модулей не сохранил их в `package.json` (вероятно, из-за нестабильности терминала); решил установкой точных версий из `expo/bundledNativeModules.json` через `npm install --save`.
- **Проблема:** `npx expo-doctor` зависал на запросе подтверждения установки; решено использовать `npx --yes expo-doctor`.
- **Проблема:** в терминале периодически появлялся посторонний символ в начале команды; обход — перевод строки в начале команды.
- `npx tsc --noEmit` — 0 ошибок (после добавления `declare module '*.css'` в `nativewind-env.d.ts`).
- `npx expo-doctor` — 20/20 checks passed.
- `npx expo export --platform ios` — успешно, Metro собрал iOS-бандл (1660 modules) с NativeWind 4.2.7 на SDK 58 / RN 0.88.2. Это фактически подтверждает работоспособность связки NativeWind 4.2.7 + SDK 58 на уровне сборки.
- Коммит этапа: `feat: configure Expo SDK 58 with Expo Router, NativeWind and strict TypeScript`.

## 16.12.2026 — Convex-бэкенд и MVP-функционал

### Бэкенд Convex
- `convex/schema.ts` — точно по спецификации: `shows`, `episodes`, `userFavorites` (+ индексы `by_show`, `by_user`, `by_user_episode`; поля таблиц не изменены).
- `convex/shows.ts`: `list`, `home` (рекомендации/трендовые/новинки), `get` (шоу + эпизоды), `search` (по автору, категории/жанру, названию и описанию шоу/выпуска).
- `convex/favorites.ts`: `list`, `isFavorite`, `toggle` (CRUD избранного для анонимного `userId` устройства).
- `convex/seed.ts`: 8 шоу (по 2 в категориях IT, Бізнес, Наука, Розваги) и 24 эпизода; аудио-URL (SoundHelix, SampleLib, ExoPlayer test media) и обложки Unsplash проверены HEAD-запросами (HTTP 200); длительности SoundHelix измерены по MP3-заголовкам (CBR 192 kbps).
- `convex dev --once` в агентном анонимном режиме (`CONVEX_AGENT_MODE=anonymous`, `CONVEX_TMPDIR` внутри проекта — иначе предупреждение о разных ФС): локальный деплой на `http://127.0.0.1:3210`, код сгенерирован в `convex/_generated`, `npx convex run seed:seed` → `{"insertedEpisodes":24,"insertedShows":8}`.
- **Проблема:** `npx convex dev` зависал в интерактивном режиме; решение — `CONVEX_AGENT_MODE=anonymous`, stdin из `NUL`, `--once --typecheck disable --tail-logs disable`.
- **Проблема:** Convex CLI создаёт `AGENTS.md`/`CLAUDE.md` в корне — удаляю после каждого запуска, в репозиторий не коммичу.
- **Convex на iPhone:** локальный деплой доступен только с ноутбука (`127.0.0.1`), для iPhone нужен облачный деплой и вход пользователя в аккаунт Convex (`npx convex login`) — запросим у пользователя перед проверкой на устройстве.

### MVP-приложение
- `PlayerProvider` (`expo-audio`: `useAudioPlayer`, `useAudioPlayerStatus`, `setAudioModeAsync` с `playsInSilentMode`, `shouldPlayInBackground`, `interruptionMode: 'doNotMix'`; lock-screen metadata; `replace` + `play`; авто-переход по `didJustFinish`; очистка lock screen при размонтировании; `updateInterval: 250`).
- Чистая логика: `queueReducer` (START/PLAY_NEXT/ADVANCE/GO_BACK/REMOVE/CLEAR, история до 20, дедупликация) и `playbackMath` (seek ±15 c с границами, прогресс, `isAtEnd`) — покрыты тестами.
- `PlayerSheet` в `(tabs)/_layout.tsx` (глобальный розсувний BottomSheet — альтернатива `player-modal.tsx`, прямо разрешённая спецификацией; отдельный маршрут не создавался): Pan-жест, интерполяция `translateY`, обложка 44→280 px (масштаб + позиция), скругление углов, прозрачность контролов, скрытие таббара (`translateY` вниз), `withSpring`-закрепление.
- Обложка-винил: `VinylArtwork` — `withRepeat(withTiming(start + 360, { duration: 8000, easing: Easing.linear }), -1)`, пауза через `cancelAnimation` на текущем угле, продолжение с того же угла (визуально бесшовно, т.к. угол по модулю 360).
- Эквалайзер: 4 полоски, `withRepeat(withTiming(...), -1, true)` + случайная амплитуда через `withTiming`, `scaleY`; показывается у активного трека в списке.
- Swipe-to-Queue: `Gesture.Pan` по строке (влево — нет, вправо), иконка списка выплывает через `interpolate`, при отпускании `withSpring(0)`, эпизод добавляется `PLAY_NEXT`, Haptics + Toast.
- `ProgressSlider`: собственный слайдер на `Gesture.Pan`, Haptics (selection при старте/тиках, impact при отпускании), обновление позиции через shared values.
- Экраны: Главная (категории, рекомендации, трендовые, новинки), Поиск (debounce 300 мс, фильтр по категории, пустые состояния), Библиотека (избранное Convex + история AsyncStorage), Шоу (`show/[id]`, «Слухати все»), `not-found`. Все строки UI — на украинском.
- `userId`: анонимный UUID (expo-crypto) в AsyncStorage; Auth в спецификации отсутствует, поэтому авторизация не добавлялась.
- Состояния загрузки/ошибок/пустоты: `LoadingState`, `EmptyState`, `AppErrorBoundary`, баннер отсутствия соединения Convex, баннер ошибки воспроизведения, экран настройки Convex при отсутствии `EXPO_PUBLIC_CONVEX_URL`.

### Проверки этапа
- `npx jest --ci`: 3 suites, 28 tests passed (queue, playbackMath, format).
- `npx tsc --noEmit`: 0 ошибок (пришлось добавить `/// <reference types="jest" />` в тесты — `expo/tsconfig.base` не подключает jest глобально).
- `npx expo-doctor`: 20/20 checks passed (исправлен конфликт скрипта `convex` → переименован в `backend`).
- `npx expo export --platform ios`: успешно, Hermes-бандл 4.9 MB.
- **Проблемы:** в Expo Router 58 больше нет прямого `@react-navigation/bottom-tabs`; типы `BottomTabBarProps` берутся из `expo-router/js-tabs`, у кастомного таббара новый API (`navigateToTab` вместо `navigation`). `Tabs` импортируется из `expo-router/js-tabs` (корневой импорт помечен deprecated).
- **Ограничение:** визуальное поведение (звук, жесты, анимации, навигация) проверено только статически/сборкой; проверка на iPhone ожидается (см. `REQUIREMENTS.md`, статусы `IPHONE`). Локальный Convex-деплой недоступен с телефона.

## 16.12.2026 — Бонусы и облачный Convex

### Convex cloud (для iPhone)
- Обнаружено, что пользователь уже авторизован в Convex CLI (`npx convex account login status`: команда `ewgenix1439`).
- Создан облачный dev-деплой: `npx convex dev --once --configure new --team ewgenix1439 --project soundwave --dev-deployment cloud`.
  - Deployment: `ewgenix1439:soundwave-5090a:dev/ewgenix1439`, URL `https://robust-schnauzer-214.eu-west-1.convex.cloud`.
  - `.env.local` обновлён (облачный URL), импортирован сид: `npx convex run seed:seed` → 8 шоу, 24 эпизода.
- `.env.local` в `.gitignore` (секреты не коммитятся); в репозитории только `.env.example`.

### Бонус B1 — офлайн-загрузка
- `src/features/downloads/downloadsStore.ts`: `File.downloadFileAsync` в `Paths.document/soundwave-downloads`, прогресс через `onProgress`, метаданные в AsyncStorage, `getLocalDownloadUri` для плеера, `deleteDownload` с удалением файла.
- `PlayerContext` при смене трека выбирает локальный файл, если он загружен (`localUri ?? audioUrl`).
- `DownloadButton` в полноэкранном плеере (прогресс в процентах, статус «Офлайн», удаление), раздел «Завантажені» в «Бібліотеці» (размер файла, удаление).
- Совместимость с Expo Go: по официальной документации `expo-file-system` помечен «Included in Expo Go»; собственных нативных модулей не добавлено, из Expo Go выходить не нужно.

### Бонус B2 — караоке по таймкодам
- `src/data/episodeExtras.ts`: таймкод-тези (start/end) для 8 эпизодов (по одному из каждого шоу). Для остальных эпизодов кнопка караоке не показывается (честно: текстов для них нет).
- `KaraokeLyrics`: активная строка подсвечивается (`interpolateColor` + `withTiming`, лёгкий scale), показывает прогресс внутри строки, автопрокрутка к активной строке, тап по строке = seek на `start`.
- **Ограничение:** тексты — демонстрационные тезисы, привязанные к таймлайну эпизода; это не распознанная речь аудиодорожки (аудио — инструментальные треки SoundHelix/SampleLib).

### Бонус B3 — градиент по доминантному цвету обложки
- `colorUtils.ts` (чистые функции: rgb/hex, adjustHex, luminance, `dominantHexFromPixels` с весами по насыщенности и пропуском прозрачных/почти чёрных/белых пикселей) — покрыто юнит-тестами.
- `dominantColor.ts`: скачивание обложки в кэш, `ImageManipulator.manipulate(...).resize(24×24).renderAsync().saveAsync(PNG)`, чтение PNG через `File.bytes()`, декодирование `fast-png`, кэш цветов в AsyncStorage, нормализация слишком тёмных/светлых цветов, фолбек по категории шоу.
- `GradientBackground`: `LinearGradient` + плавный кроссфейд старого и нового градиента через `withTiming` (650 мс).
- Все используемые модули (`expo-image-manipulator`, `expo-file-system`) входят в Expo Go; `fast-png` + `fflate` — чистый JS.

### Найденная и исправленная проблема
- **NativeWind v4 не обрабатывает `className` на `Animated.View` из Reanimated** (в интеропе зарегистрированы только базовые RN-компоненты). Перевёл все стили `Animated.View` (фон/overflow обложки, строка и swipe-слой эпизода, таббар, отступы контента плеера) на `style`, иначе на устройстве пропали бы фон, layout и скругления.

### Проверки этапа
- `npx tsc --noEmit` — 0 ошибок.
- `npx jest --ci` — 4 suites, 34 tests passed (+ colorUtils).
- `npx expo-doctor` — 20/20 checks passed.
- `npx expo export --platform ios` — успешно (Hermes 5.1 MB).
- Коммит бонусов: `feat: add offline downloads, karaoke timecodes and dominant color gradient`.

## 16.12.2026 — Финальная документация и проверки

- `REQUIREMENTS.md` переписан с итоговыми статусами: `DONE` (проверено кодом/тестами/сборкой/деплоем), `IPHONE` (реализовано, ждёт проверки на реальном iPhone), `BLOCKED` (пуш в GitHub — нужен репозиторий от пользователя).
- `README.md` на украинском: описание, стек, функционал, структура, быстрый старт (Convex local/cloud, seed, Expo Go), скрипты, результаты проверок, ограничения, пошаговый чек-лист на iPhone (15 разделов), раздел скриншотов/видео (заполняется пользователем после съёмки), git-история.
- Проверено: в `src/` и `convex/` нет `TODO/FIXME/HACK/XXX`; в git не отслеживаются секреты (`.env.local` игнорируется, в индексе только `.env.example`).
- Финальный прогон: `npx tsc --noEmit` — 0 ошибок; `npx jest --ci` — 34/34; `npx expo-doctor` — 20/20; `npx expo export --platform ios` — успешно (Hermes 5.1 MB).

### Что осталось за пользователем
1. Проверить приложение в Expo Go на iPhone по чек-листу README и обновить статусы `IPHONE` → `DONE`, добавить скриншоты/видео в `docs/screenshots/`.
2. Передать URL GitHub-репозитория для пуша (`git remote add origin <url> && git push -u origin main`).
3. При желании — переснять/уточнить караоке-тезисы и добавить таймкоды для остальных эпизодов (сейчас 8 из 24).

## 16.12.2026 — Аудит docs/course.md: Convex Auth, валидация форм, светлая/тёмная тема

### Аудит требований course.md
- В course.md явно упомянуты: бекенд Convex с **Auth** (блок 1: «валідація форм, коректна робота з бекендом (CRUD, Auth)»), **темна/світла тема** (стек и блок 4 «Адаптивність NativeWind, теми»).
- До этого аудита: Auth не было (анонимный `userId` в AsyncStorage), валидация была только у поиска, тема была только тёмная. Всё это добавлено.

### Выбор Convex Auth: v1 вместо v2
- Изучена официальная документация (docs.convex.dev/auth/convex-auth, методы email-password/username-password, best-practices; npm-пакет `@convex-dev/auth`).
- **Convex Auth v2** Email+Password требует Resend API key, верифицированный домен и веб-страницу подтверждения (`SITE_URL`), причём ссылка валидации работает только в том браузере/приложении, где начат флоу; для Expo Go на iPhone без внешних аккаунтов/домена это нереализуемо. v2-клиент документирован для React SPAs/Next.js.
- **Convex Auth v1** (`@convex-dev/auth@0.0.100`, dist-tag `v1-latest`) поддерживает React Native официально: `ConvexAuthProvider` принимает `storage` (рекомендуется обёртка над `expo-secure-store`), `Password` provider — это email+пароль без обязательного Resend/верификации, с серверной валидацией (`profile`, `validatePasswordRequirements`) и `getAuthUserId` для серверных функций.
- Установлены `@convex-dev/auth@0.0.100`, `@auth/core@^0.41.1`, `expo-secure-store@~58.0.4` («Included in Expo Go» по документации SDK 58). `expo-crypto` и `src/features/user/useUserId.ts` удалены за ненадобностью.

### Серверная часть
- `convex/auth.ts`: `convexAuth({ providers: [Password({ profile, validatePasswordRequirements })] })`, экспорты `auth, signIn, signOut, store, isAuthenticated`.
- `convex/authValidation.ts` — общий модуль валидации для сервера и клиента (email-формат/длина, пароль ≥ 8, буквы+цифры, без пробелов по краям, подтверждение пароля).
- `convex/auth.config.ts` (`domain: process.env.CONVEX_SITE_URL`, `applicationID: 'convex'`), `convex/http.ts` (`auth.addHttpRoutes(http)`).
- `convex/schema.ts`: добавлены `...authTables` Convex Auth (users, authAccounts, authSessions, authRefreshTokens, authVerificationCodes, authVerifiers, authRateLimits) рядом с таблицами по спецификации.
- `convex/users.ts`: `me` query (`getAuthUserId` → user.email/name).
- `convex/favorites.ts`: `list({})`, `isFavorite({ episodeId })`, `toggle({ episodeId })` — `userId` теперь берётся на сервере через `getAuthUserId`; без авторизации `list` возвращает `[]`, `isFavorite` — `false`, `toggle` бросает «Потрібно увійти в акаунт».
- Ключи: сгенерированы RSA-пара и JWKS через `jose` (в jose 6 понадобился `{ extractable: true }`), установлены на облачный деплой `robust-schnauzer-214` через `npx convex env set ... < файл` (значения не коммитились, временные файлы удалены). Функции и HTTP-роуты задеплоены (`npx convex dev --once` → Convex functions ready; добавлены индексы auth-таблиц).

### Клиентская часть
- `ConvexAuthProvider` с `storage={secureTokenStorage}` (SecureStore) и `shouldHandleCode={false}` вместо `ConvexProvider`.
- `src/features/auth/`: `useCurrentUser` (`useConvexAuth` + `users.me`), `validation.ts` (клиентская форма), `authErrors.ts` (маппинг ошибок, включая `InvalidSecret`/`InvalidAccountId` → «Невірний email або пароль», дубликат email, rate limit, украинские ошибки сервера).
- `src/app/auth.tsx`: экран входа/регистрации (сегментированный переключатель, поля email/пароль/подтверждение, показ/скрытие пароля, inline-ошибки, состояние загрузки, баннер серверной ошибки, украинские тексты). Маршрут `auth` добавлен в Stack (`slide_from_bottom`).
- «Бібліотека»: блок аккаунта (email, «Вийти») или CTA «Увійти або зареєструватися»; «Улюблені» без входа показывают «Увійдіть, щоб бачити улюблені»; `FavoriteButton` без входа показывает Toast и ведёт на `/auth`; `useFavoriteEpisode`/`useFavorites` используют `useConvexAuth` и не передают `userId`.

### Светлая/тёмная тема
- `tailwind.config.js`: цвета переведены на CSS-переменные `rgb(var(--color-*) / <alpha-value>)`, добавлен `darkMode: 'class'` и значения `:root` по умолчанию.
- `src/theme/themes.ts`: палитры `PALETTES.dark` (текущая) и `PALETTES.light`, маппинг CSS-переменных, `themeCssVariables`, WCAG-`contrastRatio`.
- `src/theme/ThemeProvider.tsx`: `useColorScheme`/`setColorScheme` из NativeWind, `vars()` на корневом View, сохранение выбора (`system`/`light`/`dark`) в AsyncStorage (`soundwave.theme.v1`), `useTheme()` для inline-цветов (иконки, таббар, placeholder, LinearGradient).
- Переключатель «Системна / Світла / Темна» — в «Бібліотеці»; `app.json` → `userInterfaceStyle: "automatic"`; StatusBar и фон Stack следуют теме; при раскрытом полноэкранном плеере StatusBar принудительно светлый.
- Полноэкранный плеер сознательно остаётся тёмным в обеих темах (градиент по обложке + белый текст, `FavoriteButton tone="onDark"`), чтобы сохранить читаемость на градиенте; остальные экраны и мини-плеер следуют теме.
- Найдено тестами: прежний `relativeLuminance` в colorUtils линейный (не WCAG), из-за чего контраст считался неверно; для `contrastRatio` добавлена корректная WCAG-формула с гамма-коррекцией.

### Проверки
- Сервер (фактические вызовы `ConvexHttpClient` к облачному деплою): `bad_email_rejected=OK`, `short_password_rejected=OK`, `signup_tokens=true`, `me_email_normalized=true`, `favorite_added=true`, `favorite_removed=true`, `unauth_toggle_rejected=OK`, `unauth_list_empty=true`, `wrong_password_rejected` подтверждён (ошибка `InvalidSecret`), `signin_tokens=true`. В dev-базе остались тестовые QA-аккаунты `qa-*@soundwave.test`.
- `npx jest --ci`: 6 suites, 50 tests passed (+ `validation.test.ts`, `themes.test.ts`).
- `npx tsc --noEmit`: 0 ошибок.
- `npx expo-doctor`: 20/20 checks passed.
- `npx expo export --platform ios`: успешно, Hermes 5.2 MB.
- Все тесты и проверки выполнены до коммита; временные файлы (`.tmp-docs`, `.tmp-authpkg`, логи) удалены, секреты (JWT-ключи) в репозиторий не попали.

### Что осталось за пользователем
1. Проверить на iPhone: сценарии входа/регистрации, валидацию, синхронизацию улюблених, переключение и сохранение тем (чек-лист README, разделы 16–17), затем обновить статусы `IPHONE` в `REQUIREMENTS.md`.
2. Приватный репозиторий `SoundWave` создаётся через `gh` и туда выполняется пуш (см. финальный коммит).

### Пуш в GitHub
- Создан приватный репозиторий `gh repo create SoundWave --private --source=. --remote=origin --push`: https://github.com/Ewwwgg/SoundWave (visibility: PRIVATE, default branch `main`).
- Ветка `main` запушена, remote `origin` настроен; статусы P8/V4 обновлены на DONE.

## 16.12.2026 — Исправление багов с iPhone (MiniPlayer, ошибки входа)

### Баг 1 — обложка MiniPlayer перекрывала название и автора
- **Причина (именно в расчёте позиции, не в отступах):** контейнер `Animated.View` с обложкой в `PlayerSheet` не имел `position: 'absolute'` и явных `width`/`height`, поэтому как единственный flow-элемент колоночного контейнера листа получал `alignItems: stretch` и растягивался на всю ширину экрана (например, 390 px) при высоте 280 px. `transform: scale` в React Native применяется относительно центра layout-бокса, поэтому при масштабе `44 / 280` центр обложки смещался с (44, 32) на (~99, 32): картинка 44 px оказывалась поверх текста, который начинается с 76 px от левого края экрана (12 + 10 + 44 + 10). В развёрнутом состоянии `scale = 1` оставлял обложку смещённой влево относительно `expandedLeft = (windowWidth - 280) / 2`. Смена вкладок/ререндеры не меняли растянутую ширину, поэтому обложка оставалась поверх текста.
- **Исправление:** геометрия вынесена в чистый модуль `src/features/player/miniPlayerLayout.ts`: `MINI_CARD_INSET = 12`, `MINI_ARTWORK_INSET = 10`, `MINI_ARTWORK_SIZE = 44`, `MINI_TEXT_INSET = 10 + 44 + 10 = 64`, `getMiniArtworkSlot()` (центр слота `centerX = 12 + 10 + 44 / 2 = 44`, `centerY = MINI_PLAYER_HEIGHT / 2 = 32`, `size = 44`) и `computeCollapsedTop()`; `PlayerUIContext` реэкспортирует прежние константы/функцию (совместимость импортов сохранена).
  - Контейнер обложки получил `position: 'absolute'`, `width: ARTWORK_SIZE`, `height: ARTWORK_SIZE`, `overflow: 'hidden'` — больше не растягивается по ширине экрана.
  - Свёрнутые координаты вычисляются от центра слота 44 px: `left = centerX - 280 / 2 = -96`, `top = centerY - 280 / 2 = -108`, масштаб `44 / 280`; после масштабирования вокруг центра фрейма 280 px обложка занимает ровно `x = 22..66`, `y = 10..54`.
  - Левый отступ текста карточки мини-плеера задаётся из `MINI_TEXT_INSET` (вместо ручного `pl-[64px]`), отступ карточки — из `MINI_CARD_INSET`.
- **Статус:** код исправлен, позиция и масштаб покрыты юнит-тестами (`src/features/player/__tests__/miniPlayerLayout.test.ts`). **Визуально на iPhone НЕ подтверждено** — нужно проверить на устройстве: обложка в слоте 44 px слева, не перекрывает название/шоу в свёрнутом состоянии, во время вращения в полном плеере, после разворачивания и сворачивания, после переключения вкладок.


### Баг 2 — красный экран «Server Error: InvalidAccountId» при входе
- **Причина:** Convex Auth v1 бросает ожидаемые ошибки (`InvalidAccountId` — аккаунта с таким email нет, `InvalidSecret` — неверный пароль, `Account ... already exists` — повторная регистрация, `TooManyFailedAttempts`, украинская серверная валидация из `convex/authValidation.ts`) как ошибки action `auth:signIn`. Клиент Convex перед отклонением промиса пишет любую ошибку функции через `logForFunction(..., "error", ...)` → `logger.error(...)`; логгер по умолчанию (`DefaultLogger`) вызывает `console.error`, а в Expo Go на iOS `console.error` открывает LogBox красным экраном поверх формы. В `auth.tsx` ошибка уже перехватывалась в `.catch`, но `console.warn('Помилка авторизації', error)` тоже давал жёлтый LogBox, а сообщение формы оставалось под ним.
- **Исправление:**
  - `src/features/auth/authErrors.ts`: добавлены `extractErrorMessage`, `isExpectedAuthError` (распознаёт `InvalidSecret`/`InvalidAccountId`/`Invalid credentials`/`AccountAlreadyExists`/`TooManyFailedAttempts`, `missing password/email/flow`, а украинские тексты — только для `auth:signIn` или без Convex-префикса; ошибки других Convex-функций и сетевые ошибки ожидаемыми не считаются), `stripConvexErrorWrapper` (корректно очищает и `[CONVEX A(auth:signIn)] Server Error: ...`, и `[Request ID: ...] Server Error\nUncaught Error: ...`). `mapAuthError` по-прежнему возвращает «Невірний email або пароль», «Акаунт з таким email уже існує. Спробуйте увійти.» и т.д.
  - `src/lib/convexLogger.ts`: собственный логгер для `ConvexReactClient` (передан в `src/app/_layout.tsx` опцией `logger`). В `error()` ожидаемые ошибки входа/регистрации пишутся через `console.log` (без LogBox), все остальные ошибки — через `console.error` (не скрываются). `log`, `warn`, `logVerbose` сохранены.
  - `src/app/auth.tsx`: в `.catch` сообщение в форме выводится всегда; ожидаемая ошибка логируется `console.log`, неожиданная — `console.error`.
- **Фактическая проверка на облачном деплое (`ConvexHttpClient`):** несуществующий email → `InvalidAccountId` (OK); неверный пароль → `InvalidSecret` (OK); повторная регистрация того же email с другим паролем → `Account ... already exists` (OK); повторная регистрация с тем же паролем в Convex Auth v1 просто выполняет вход и возвращает токены (поведение библиотеки, не ошибка); невалидный email → «Некоректна email-адреса» (OK); короткий пароль → «Пароль має містити щонайменше 8 символів» (OK); регистрация и вход → токены (OK). В dev-базе добавлены QA-аккаунты `qa-fix-*@soundwave.test`.
- **Статус:** код исправлен, маппинг и логгер покрыты тестами (`convexLogger.test.ts`, `validation.test.ts`). **Поведение в Expo Go на iPhone НЕ подтверждено** — нужно проверить на устройстве: вход с незарегистрированным email и с неверным паролем показывает украинское сообщение в форме и не открывает LogBox; повторная регистрация показывает сообщение; неожиданные ошибки не скрываются.

### Проверки
- `npx tsc --noEmit` — 0 ошибок.
- `npx jest --ci` — 8 suites, 60 tests passed (+ `miniPlayerLayout.test.ts`, `convexLogger.test.ts`; расширены `mapAuthError`/`isExpectedAuthError`).
- `npx --yes expo-doctor` — 20/20 checks passed.
- `npx expo export --platform ios` — успешно (Hermes 5.2 MB).
- Облачный Convex Auth проверен реальными вызовами: форматы ошибок совпадают с паттернами `mapAuthError`/`isExpectedAuthError`/логгера.
- Коммиты: `fix: keep mini player artwork inside its 44px slot`, `fix: show sign-in errors in form without LogBox`.


## 16.12.2026 — Исправление трёх визуальных багов с iPhone (винил, сетка поиска, эквалайзер)

### Баг 1 — квадратная обложка вместо круглой пластинки
- **Причина:** `VinylArtwork` рисовал квадратное изображение 280×280, а `PlayerSheet` обрезал его прямоугольной маской с `borderRadius` 56→32 px (в масштабе свёрнутого состояния это ~8.8 px). При вращении были видны углы квадрата; в мини-плеере обложка выглядела скруглённым квадратом, а не кругом 44 px.
- **Исправление:** `src/features/player/vinylGeometry.ts` (`getVinylGeometry(size)`) — пропорции пластинки: круглая обложка 64% диаметра, 4 концентрические дорожки (ratio 0.28 / 0.5 / 0.72 / 0.92 от обложки к краю), отверстие 14% диаметра по центру, толщины линий с минимумом 1 px. `VinylArtwork` теперь рисует круглый диск (`borderRadius = size / 2`): тёмный ободок `#0A0A11` с 4 кольцевыми дорожками, круглая обложка внутри (`overflow: 'hidden'`, `borderRadius = coverSize / 2`), отверстие по центру с обводкой; обводка вынесена в отдельный абсолютный слой, чтобы `borderWidth` не смещал внутренние элементы от центра. Вращение и остановка на текущем угле сохранены без изменений (`cancelAnimation` + `angle.value % 360`).
- `PlayerSheet`: убраны `overflow: 'hidden'` и анимированный `borderRadius` у контейнера обложки — круглую форму задаёт сам диск, переход 44↔280 остаётся непрерывным (интерполяция `left/top/scale` по `sheetProgress`), диск не обрезается прямоугольной маской.
- **Статус:** код + юнит-тесты (`vinylGeometry.test.ts`); **визуально на iPhone НЕ подтверждено**.

### Баг 2 — сетка «Поиска» не занимает всю ширину
- **Причина:** `ShowCard` в поиске использовал фиксированную ширину `width = 150` (значение по умолчанию для горизонтальных лент), а контейнер — `flex-row flex-wrap gap-4`; на 390 px при внутренней ширине 350 px две карточки занимали 150 + 16 + 150 = 316 px, справа оставался большой пустой отступ 34 px.
- **Исправление:** `src/lib/grid.ts` — `computeGridItemWidth(containerWidth, columns, gap)`; в `search.tsx` ширина карточки = `computeGridItemWidth(windowWidth - 20 * 2, 2, 16)`, контейнер сетки получил те же `paddingHorizontal: 20` и `gap: 16`, карточки — `width={showCardWidth}`; `useWindowDimensions` обновляет ширину при повороте/изменении окна. Проверены все экраны: `flex-wrap`-сетка есть только в `search.tsx`; на «Главной» — горизонтальные `ScrollView` с фиксированными карточками 150/152 px (это ленты, не сетка), в «Библиотеке»/`show/[id]`/очереди — одноколоночные списки.
- **Статус:** код + тесты (`grid.test.ts`); **визуально на iPhone НЕ подтверждено**.

### Баг 3 — эквалайзер прижат к кнопке паузы и похож на точки с палкой
- **Причина:** `Equalizer` стоял после `Text` с `flex-1` в строке названия, поэтому прижимался к правому краю блока текста — вплотную к кнопке play/pause; полоски имели разную ширину/высоты (9–18 px) и масштабировались через `scaleY` от центра (казались точками); на паузе анимация продолжала меняться.
- **Исправление:** `Equalizer` — 4 полоски одинаковой ширины 3 px с равным шагом 2 px, блок высотой 20 px (как строка `text-sm`), `alignItems: 'flex-end'` (растут от общей нижней линии), высота анимируется `height` из `level * random`, зажатая в диапазон 30–100%; на паузе `cancelAnimation` и `withTiming` к ровным 30% для всех полосок; цвет — `colors.accent`. В `EpisodeRow` блок перенесён влево от названия (`mr-2`), название — `numberOfLines={1}` с `flex-1`, поэтому длинное название обрезается и не наезжает на полоски; показывается только у активного эпизода.
- Затрагивает все списки эпизодов (`EpisodeRow`): «Новинки» на «Главной», «Випуски» в «Поиске», «Усі випуски» на странице шоу, «Улюблені»/«Завантажені»/«Історія» в «Библиотеке».
- **Статус:** код; **визуально на iPhone НЕ подтверждено**.

### Проверки
- `npx tsc --noEmit` — 0 ошибок.
- `npx jest --ci` — 10 suites, 65 tests passed (+ `vinylGeometry.test.ts`, `grid.test.ts`).
- `npx --yes expo-doctor` — 20/20 checks passed.
- `npx expo export --platform ios` — успешно (Hermes 5.2 MB).
- Коммиты: `fix: render circular vinyl disc with grooves and center hole`, `fix: make search show grid fill available width`, `fix: place equalizer next to active episode title`.


## 17.12.2026 — Скриншоты с реального iPhone в README

### Что сделано
- Пять скриншотов из Expo Go на iPhone перенесены из корня проекта в `docs/screenshots/` с понятными именами: `home.jpg`, `search.jpg`, `player-vinyl.jpg`, `library-dark.jpg`, `library-light.jpg` (590×1280, JPG).
- Раздел «Скріншоти та відео» в `README.md` заполнен таблицей с этими скриншотами и подписями (вместо заглушки); чек-лист раздела 18 обновлён (скриншоты и их вставка отмечены, короткое видео — опционально).
- По скриншотам с устройства подтверждён внешний вид исправлений: круглая пластинка-вініл (тёмный ободок, дорожки, обложка внутри, отверстие по центру), круглая обложка 44px в мини-плеере и её слот без перекрытия текста, сетка «Поиска» на всю ширину с одинаковыми отступами, эквалайзер слева от названия активного выпуска, тёмная и светлая темы, вход в аккаунт.
- `REQUIREMENTS.md`: K6 → DONE; BUG1 и VINYL/GRID/EQ отмечены DONE (визуальная часть подтверждена скриншотами); динамика вращения/паузы остаётся в A2.1/A2.2/A3.3 со статусом IPHONE.
- Локальная ветка синхронизирована с правками README, сделанными пользователем на GitHub (`3aa29ac`: убраны секции Git history и License, ссылка репозитория без «private»).

### Проверки
- Код не менялся (только документация и изображения); перед коммитом в изменениях только `docs/screenshots/`, `README.md`, `REQUIREMENTS.md`, `JOURNAL.md`.
- Коммит: `feat: add iPhone screenshots to README and requirements`.

