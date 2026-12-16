import { mutation } from './_generated/server';

const DAY_MS = 24 * 60 * 60 * 1000;
const BASE_TIME = Date.UTC(2026, 11, 16, 9, 0, 0);

const song = (n: number) => `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${n}.mp3`;
const sample = (name: string) => `https://download.samplelib.com/mp3/${name}.mp3`;
const cover = (id: string) => `https://images.unsplash.com/${id}?w=600&q=80&auto=format&fit=crop`;
const extraAudio = 'https://storage.googleapis.com/exoplayer-test-media-0/play.mp3';

type SeedEpisode = {
  title: string;
  audioUrl: string;
  durationSeconds: number;
  daysAgo: number;
  description: string;
};

type SeedShow = {
  title: string;
  author: string;
  coverUrl: string;
  description: string;
  category: string;
  episodes: SeedEpisode[];
};

const SEED_SHOWS: SeedShow[] = [
  {
    title: 'Код і Кава',
    author: 'Олена Ковальчук',
    coverUrl: cover('photo-1518770660439-4636190af475'),
    description:
      'Розмови про сучасну розробку без зайвого пафосу: інструменти, архітектура та щоденні виклики фронтенду.',
    category: 'IT',
    episodes: [
      {
        title: 'Як перестати боятися TypeScript',
        audioUrl: song(1),
        durationSeconds: 373,
        daysAgo: 4,
        description: 'Розбираємо строгу типізацію на практиці: від простих типів до складних узагальнень.',
      },
      {
        title: 'Expo Router: навігація без болю',
        audioUrl: song(2),
        durationSeconds: 426,
        daysAgo: 11,
        description: 'Tabs, Stack, динамічні маршрути та як тримати навігацію під контролем.',
      },
      {
        title: 'Reanimated у продакшені',
        audioUrl: song(3),
        durationSeconds: 344,
        daysAgo: 18,
        description: 'Worklets, жести та анімації, які працюють у UI-потоці на 60 FPS.',
      },
    ],
  },
  {
    title: 'Український Frontend',
    author: 'Дмитро Савченко',
    coverUrl: cover('photo-1526374965328-7f61d4dc18c5'),
    description:
      'Подкаст про українську фронтенд-спільноту, інструменти та реальні проєкти.',
    category: 'IT',
    episodes: [
      {
        title: 'NativeWind: стилі без стилів',
        audioUrl: song(4),
        durationSeconds: 303,
        daysAgo: 2,
        description: 'Як Tailwind-класи працюють у React Native та що варто знати про продуктивність.',
      },
      {
        title: 'Convex замість REST',
        audioUrl: song(5),
        durationSeconds: 354,
        daysAgo: 9,
        description: 'Реактивна база даних, запити та мутації без ручного написання API.',
      },
      {
        title: 'Дайджест IT-тижня',
        audioUrl: sample('sample-20s'),
        durationSeconds: 20,
        daysAgo: 16,
        description: 'Короткий огляд головних новин тижня за двадцять секунд.',
      },
    ],
  },
  {
    title: 'Бізнес без краватки',
    author: 'Ірина Гончар',
    coverUrl: cover('photo-1507679799987-c73779587ccf'),
    description:
      'Підприємці про гроші, команди та рішення, які змінюють компанії.',
    category: 'Бізнес',
    episodes: [
      {
        title: 'Перший мільйон: міфи та цифри',
        audioUrl: song(7),
        durationSeconds: 421,
        daysAgo: 5,
        description: 'Скільки насправді потрібно часу та ресурсів, щоб вийти на перший мільйон.',
      },
      {
        title: 'Як продавати продукт без бюджету',
        audioUrl: song(8),
        durationSeconds: 325,
        daysAgo: 12,
        description: 'Практичні канали залучення клієнтів, коли маркетинговий бюджет дорівнює нулю.',
      },
      {
        title: 'Найм першої команди',
        audioUrl: song(9),
        durationSeconds: 389,
        daysAgo: 19,
        description: 'Кого шукати першим, як перевіряти компетенції та не вигоріти від співбесід.',
      },
    ],
  },
  {
    title: 'Стартап Щоденник',
    author: 'Максим Бондар',
    coverUrl: cover('photo-1554224155-6726b3ff858f'),
    description:
      'Щирий щоденник засновника: від ідеї до перших грошей, без прикрас.',
    category: 'Бізнес',
    episodes: [
      {
        title: 'Ідея, яка вижила',
        audioUrl: song(10),
        durationSeconds: 527,
        daysAgo: 3,
        description: 'Як перевіряти гіпотези та вчасно відмовлятися від поганих ідей.',
      },
      {
        title: 'Інвестор сказав «ні»',
        audioUrl: song(11),
        durationSeconds: 551,
        daysAgo: 10,
        description: 'Що писати в наступному листі після відмови та як не втратити мотивацію.',
      },
      {
        title: 'Кешфлоу на пальцях',
        audioUrl: song(12),
        durationSeconds: 514,
        daysAgo: 17,
        description: 'Проста модель руху грошей у стартапі без складних таблиць.',
      },
    ],
  },
  {
    title: 'Наука на каві',
    author: 'Андрій Мельник',
    coverUrl: cover('photo-1532094349884-543bc11b234d'),
    description:
      'Короткі наукові історії, які пояснюють складні речі простою мовою.',
    category: 'Наука',
    episodes: [
      {
        title: 'Чому небо синє, а космос чорний',
        audioUrl: song(13),
        durationSeconds: 470,
        daysAgo: 6,
        description: 'Розсіювання світла, атмосфера та чому космос здається безмежно темним.',
      },
      {
        title: 'Сон: мозок прибирає сміття',
        audioUrl: song(14),
        durationSeconds: 516,
        daysAgo: 13,
        description: 'Що відбувається з мозком під час сну та чому сон важливіший за каву.',
      },
      {
        title: "Квантові комп'ютери простими словами",
        audioUrl: song(15),
        durationSeconds: 438,
        daysAgo: 20,
        description: 'Кубити, суперпозиція та задачі, які класичні компʼютери не подужають.',
      },
    ],
  },
  {
    title: 'Космос поруч',
    author: 'Софія Литвин',
    coverUrl: cover('photo-1517976487492-5750f3195933'),
    description:
      'Подорожі Сонячною системою та новини космічних місій у форматі аудіоекскурсій.',
    category: 'Наука',
    episodes: [
      {
        title: 'Місяць: друга база людства',
        audioUrl: song(16),
        durationSeconds: 483,
        daysAgo: 1,
        description: 'Чому повернення на Місяць — це не лише романтика, а й стратегія.',
      },
      {
        title: 'Марс без романтики',
        audioUrl: song(17),
        durationSeconds: 901,
        daysAgo: 8,
        description: 'Радіація, пил, холод і довга дорога: реальні умови польоту на Марс.',
      },
      {
        title: 'Коротке зведення з орбіти',
        audioUrl: extraAudio,
        durationSeconds: 161,
        daysAgo: 15,
        description: 'Огляд актуальних запусків і спостережень за останній тиждень.',
      },
    ],
  },
  {
    title: 'Вечірній мікс',
    author: 'SoundWave Studio',
    coverUrl: cover('photo-1470225620780-dba8ba36b745'),
    description:
      'Музичні мікси для роботи, дороги та вечірнього відпочинку.',
    category: 'Розваги',
    episodes: [
      {
        title: 'Мікс №1: нічний драйв',
        audioUrl: song(6),
        durationSeconds: 280,
        daysAgo: 7,
        description: 'Енергійний мікс для нічної дороги або дедлайну.',
      },
      {
        title: 'Мікс №2: ранковий фокус',
        audioUrl: song(1),
        durationSeconds: 373,
        daysAgo: 14,
        description: 'Спокійний ритм для продуктивного ранку.',
      },
      {
        title: 'Мікс №3: дощовий вечір',
        audioUrl: song(5),
        durationSeconds: 354,
        daysAgo: 21,
        description: 'Атмосферний мікс для вечора під дощем.',
      },
    ],
  },
  {
    title: 'Кіно та попкорн',
    author: 'Наталка Романюк',
    coverUrl: cover('photo-1487180144351-b8472da7d491'),
    description:
      'Обговорюємо фільми, серіали та саундтреки, які варті уваги.',
    category: 'Розваги',
    episodes: [
      {
        title: 'Українське кіно 2026: топ-5',
        audioUrl: song(12),
        durationSeconds: 514,
        daysAgo: 3,
        description: 'Пʼять українських фільмів року, які варто побачити на великому екрані.',
      },
      {
        title: 'Трейлер сезону',
        audioUrl: sample('sample-12s'),
        durationSeconds: 12,
        daysAgo: 10,
        description: 'Короткий анонс нового сезону подкасту.',
      },
      {
        title: 'Саундтреки, які ми наслівуємо',
        audioUrl: song(8),
        durationSeconds: 325,
        daysAgo: 24,
        description: 'Музика з фільмів, що застрягає в голові на тижні.',
      },
    ],
  },
];

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existingShows = await ctx.db.query('shows').collect();
    const showByTitle = new Map(existingShows.map((show) => [show.title, show] as const));

    let insertedShows = 0;
    let insertedEpisodes = 0;

    for (const seedShow of SEED_SHOWS) {
      let showId = showByTitle.get(seedShow.title)?._id;
      if (showId === undefined) {
        showId = await ctx.db.insert('shows', {
          title: seedShow.title,
          author: seedShow.author,
          coverUrl: seedShow.coverUrl,
          description: seedShow.description,
          category: seedShow.category,
        });
        insertedShows += 1;
      }

      const existingEpisodes = await ctx.db
        .query('episodes')
        .withIndex('by_show', (q) => q.eq('showId', showId))
        .collect();
      const existingTitles = new Set(existingEpisodes.map((episode) => episode.title));

      for (const episode of seedShow.episodes) {
        if (existingTitles.has(episode.title)) {
          continue;
        }
        await ctx.db.insert('episodes', {
          showId,
          title: episode.title,
          audioUrl: episode.audioUrl,
          durationSeconds: episode.durationSeconds,
          publishedAt: BASE_TIME - episode.daysAgo * DAY_MS,
          description: episode.description,
        });
        insertedEpisodes += 1;
      }
    }

    return { insertedShows, insertedEpisodes };
  },
});
