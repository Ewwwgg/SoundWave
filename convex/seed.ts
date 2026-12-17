import { mutation } from './_generated/server';

const DAY_MS = 24 * 60 * 60 * 1000;
const BASE_TIME = Date.UTC(2026, 11, 16, 9, 0, 0);

// Бесплатная музыка под свободными лицензиями (Creative Commons) с archive.org:
// прямые ссылки на mp3, длительности взяты из метаданных archive.org.
const track = (item: string, file: string) => `https://archive.org/download/${item}/${file}`;
const cover = (id: string) => `https://images.unsplash.com/${id}?w=600&q=80&auto=format&fit=crop`;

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
        audioUrl: track('DWK031', 'Aydio_-_01_-_Track.mp3'),
        durationSeconds: 378,
        daysAgo: 4,
        description: 'Розбираємо строгу типізацію на практиці: від простих типів до складних узагальнень.',
      },
      {
        title: 'Expo Router: навігація без болю',
        audioUrl: track('NS050', '13-NS050-James-Murfet_17oct2010.mp3'),
        durationSeconds: 343,
        daysAgo: 11,
        description: 'Tabs, Stack, динамічні маршрути та як тримати навігацію під контролем.',
      },
      {
        title: 'Reanimated у продакшені',
        audioUrl: track('MIXG032', '08_VAD_-_Night_City.mp3'),
        durationSeconds: 423,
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
        audioUrl: track('DWK123', 'ProleteR_-_03_-_Soul_Key.mp3'),
        durationSeconds: 303,
        daysAgo: 2,
        description: 'Як Tailwind-класи працюють у React Native та що варто знати про продуктивність.',
      },
      {
        title: 'Convex замість REST',
        audioUrl: track('DWK031', 'Aydio_-_04_-_Step_One.mp3'),
        durationSeconds: 333,
        daysAgo: 9,
        description: 'Реактивна база даних, запити та мутації без ручного написання API.',
      },
      {
        title: 'Дайджест IT-тижня',
        audioUrl: track('MIXG032', '10_Zipp_-_Coffee_Break.mp3'),
        durationSeconds: 62,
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
        audioUrl: track('DWK123', 'ProleteR_-_06_-_Back_Home.mp3'),
        durationSeconds: 285,
        daysAgo: 5,
        description: 'Скільки насправді потрібно часу та ресурсів, щоб вийти на перший мільйон.',
      },
      {
        title: 'Як продавати продукт без бюджету',
        audioUrl: track('MIXG032', '05_VAD_-_City_Woman.mp3'),
        durationSeconds: 277,
        daysAgo: 12,
        description: 'Практичні канали залучення клієнтів, коли маркетинговий бюджет дорівнює нулю.',
      },
      {
        title: 'Найм першої команди',
        audioUrl: track('DWK031', 'Aydio_-_03_-_XHD.mp3'),
        durationSeconds: 313,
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
        audioUrl: track('DWK123', 'ProleteR_-_08_-_The_Misfit_Song.mp3'),
        durationSeconds: 285,
        daysAgo: 3,
        description: 'Як перевіряти гіпотези та вчасно відмовлятися від поганих ідей.',
      },
      {
        title: 'Інвестор сказав «ні»',
        audioUrl: track('NS050', '01-NS050-Multi-Panel_Christmas-With-Mr-Rice.mp3'),
        durationSeconds: 241,
        daysAgo: 10,
        description: 'Що писати в наступному листі після відмови та як не втратити мотивацію.',
      },
      {
        title: 'Кешфлоу на пальцях',
        audioUrl: track('DWK123', 'ProleteR_-_01_-_April_Showers.mp3'),
        durationSeconds: 269,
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
        audioUrl: track('NS050', '08-NS050-Medos-Little-Trap_Lake.mp3'),
        durationSeconds: 254,
        daysAgo: 6,
        description: 'Розсіювання світла, атмосфера та чому космос здається безмежно темним.',
      },
      {
        title: 'Сон: мозок прибирає сміття',
        audioUrl: track('DWK123', 'ProleteR_-_05_-_U_Can_Get_It.mp3'),
        durationSeconds: 259,
        daysAgo: 13,
        description: 'Що відбувається з мозком під час сну та чому сон важливіший за каву.',
      },
      {
        title: "Квантові комп'ютери простими словами",
        audioUrl: track('MIXG032', '07_Igor_Leontyev_-_Remote_District.mp3'),
        durationSeconds: 266,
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
        audioUrl: track('DWK031', 'Aydio_-_02_-_Deltitnu.mp3'),
        durationSeconds: 282,
        daysAgo: 1,
        description: 'Чому повернення на Місяць — це не лише романтика, а й стратегія.',
      },
      {
        title: 'Марс без романтики',
        audioUrl: track('DWK123', 'ProleteR_-_02_-_Downtown_Irony.mp3'),
        durationSeconds: 261,
        daysAgo: 8,
        description: 'Радіація, пил, холод і довга дорога: реальні умови польоту на Марс.',
      },
      {
        title: 'Коротке зведення з орбіти',
        audioUrl: track('NS050', '15-NS050-San-Ei_Footnotes.mp3'),
        durationSeconds: 165,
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
        audioUrl: track('DWK123', 'ProleteR_-_11_-_Do_A_Stupid_Little_Dance_feat._Taskrok.mp3'),
        durationSeconds: 212,
        daysAgo: 7,
        description: 'Енергійний мікс для нічної дороги або дедлайну.',
      },
      {
        title: 'Мікс №2: ранковий фокус',
        audioUrl: track('DWK123', 'ProleteR_-_10_-_Faidherbe_Square_feat._Mister_Colfer_and_DJ_Crabees.mp3'),
        durationSeconds: 232,
        daysAgo: 14,
        description: 'Спокійний ритм для продуктивного ранку.',
      },
      {
        title: 'Мікс №3: дощовий вечір',
        audioUrl: track('DWK123', 'ProleteR_-_04_-_A_Million_Dollar.mp3'),
        durationSeconds: 248,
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
        audioUrl: track('DWK123', 'ProleteR_-_07_-_Muhammad_Ali.mp3'),
        durationSeconds: 239,
        daysAgo: 3,
        description: 'Пʼять українських фільмів року, які варто побачити на великому екрані.',
      },
      {
        title: 'Трейлер сезону',
        audioUrl: track('MIXG032', '02_Dog_On_Springs_-_Footloose_feat_Paul_Whiteman.mp3'),
        durationSeconds: 123,
        daysAgo: 10,
        description: 'Короткий анонс нового сезону подкасту.',
      },
      {
        title: 'Саундтреки, які ми наслівуємо',
        audioUrl: track('DWK123', 'ProleteR_-_12_-_Thats_Life_Frank_Sinatra_Tribute.mp3'),
        durationSeconds: 155,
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
    let updatedEpisodes = 0;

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
      const existingByTitle = new Map(
        existingEpisodes.map((episode) => [episode.title, episode] as const),
      );

      for (const episode of seedShow.episodes) {
        const existing = existingByTitle.get(episode.title);
        if (existing) {
          // Аудио и длительность обновляем у уже существующих эпизодов,
          // чтобы повторный `convex run seed:seed` подхватывал новые треки.
          if (
            existing.audioUrl !== episode.audioUrl ||
            existing.durationSeconds !== episode.durationSeconds
          ) {
            await ctx.db.patch(existing._id, {
              audioUrl: episode.audioUrl,
              durationSeconds: episode.durationSeconds,
            });
            updatedEpisodes += 1;
          }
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

    return { insertedShows, insertedEpisodes, updatedEpisodes };
  },
});
