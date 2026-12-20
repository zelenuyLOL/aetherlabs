export interface MetricItem {
  value: string;
  label: string;
  context: string;
}

export interface CapabilityItem {
  index: string;
  title: string;
  summary: string;
  detail: string;
  wide?: boolean;
  glyph: 'shader' | 'scroll' | 'pacing' | 'material' | 'instancing' | 'funnel';
}

export interface CaseStudyItem {
  id: string;
  index: string;
  client: string;
  title: string;
  category: 'Запуск продукту' | 'Рушій WebGL';
  outcome: string;
  timeframe: string;
  quote: string;
  author: string;
  role: string;
}

export const KEY_METRICS: MetricItem[] = [
  {
    value: '99,98%',
    label: 'Безвідмовна робота',
    context: 'Виміряно на глобальних запусках за останні 12 місяців',
  },
  {
    value: '120 fps',
    label: 'Межа плавності кадрів',
    context: 'Адаптивне масштабування пікселів для десктопів і смартфонів',
  },
  {
    value: '38 мс',
    label: 'Старт першої сцени',
    context: 'Жодних затримок завантаження завдяки процедурним шейдерам',
  },
  {
    value: '4,2×',
    label: 'Зростання конверсії демо',
    context: 'Медіанний приріст порівняно зі статичними лендингами',
  },
];

export const PARTNER_BRANDS = [
  'Northstar',
  'Verve Robotics',
  'Kinetix Studio',
  'Helios Labs',
  'Forma Systems',
] as const;

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01.',
    title: 'Процедурний шейдерний конвеєр',
    summary:
      'Фізично коректна іридисценція, віддзеркалення рідкого хрому та кастомна деформація вершин, скомпільовані безпосередньо для браузера.',
    detail: 'Без затримок HDR · Студійне середовище RoomEnvironment IBL · ACES Filmic',
    wide: true,
    glyph: 'shader',
  },
  {
    index: '02.',
    title: 'Хореографія прокручування',
    summary:
      'Ключові позиції сцени плавно змінюють глибину камери, обертання та розведення кілець під час скролу.',
    detail: 'Експоненційне згладжування · Паралакс від курсора',
    glyph: 'scroll',
  },
  {
    index: '03.',
    title: 'Адаптивний контроль GPU',
    summary:
      'Автоматичне обмеження DPR, пауза у неактивній вкладці та м’яке керування кадрами забезпечують стабільність на будь-якому пристрої.',
    detail: 'DPR до 2× · Підтримка reduced-motion',
    glyph: 'pacing',
  },
  {
    index: '04.',
    title: 'Інтерактивна студія матеріалів',
    summary:
      'Перемикайте геометрію сцени, студійне освітлення та розкладання шарів у реальному часі без перезавантаження контексту WebGL.',
    detail: 'Миттєві uniform-оновлення · Стабільний життєвий цикл canvas',
    glyph: 'material',
  },
  {
    index: '05.',
    title: 'Інстансована геометрія',
    summary:
      'Сотні скляних призм і металевих вузлів на орбіті відтворюються за один виклик рендерингу з індивідуальним масштабом і відтінком.',
    detail: 'Нуль алокацій на кадр · Спільний буфер інстансів',
    glyph: 'instancing',
  },
  {
    index: '06.',
    title: 'Інтерфейс, заточений під конверсію',
    summary:
      'Контрастна типографіка, скляні картки зі світловим акцентом під курсором і доступні форми заявок поверх живої 3D-сцени.',
    detail: 'Контраст WCAG AA · Валідація заявок · Навігація з клавіатури',
    wide: true,
    glyph: 'funnel',
  },
];

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    id: 'helios-launch',
    index: '01.',
    client: 'Helios Labs',
    title: 'Презентація автономного лідара',
    category: 'Запуск продукту',
    outcome: '+148% цільових демо-запитів за 90 днів',
    timeframe: 'Запуск Q3 · розробка 6 тижнів',
    quote:
      'Попередня сторінка запуску трималася на важких відео, які гальмували на телефонах. Перехід на живу 3D-сцену зі скрол-анімацією знизив показник відмов на 41% і подвоїв час перегляду інженерами.',
    author: 'Олена Коваленко',
    role: 'VP із продуктового маркетингу, Helios Labs',
  },
  {
    id: 'verve-optics',
    index: '02.',
    client: 'Verve Robotics',
    title: 'Інтерактивний інспектор актуатора',
    category: 'Рушій WebGL',
    outcome: 'На 62% швидші технічні рев’ю перед продажем',
    timeframe: 'Продакшн-реліз · 2026',
    quote:
      'Раніше інженери надсилали статичні CAD-презентації перед кожним дзвінком. Тепер клієнти самостійно розбирають вузол і перемикають покриття прямо у браузері ще до зустрічі.',
    author: 'Маркус Чен',
    role: 'Керівник креативної інженерії, Verve Robotics',
  },
  {
    id: 'forma-showcase',
    index: '03.',
    client: 'Forma Systems',
    title: 'Модульний архітектурний конфігуратор',
    category: 'Запуск продукту',
    outcome: 'У 3,8× довша середня тривалість сесії',
    timeframe: 'Глобальна кампанія · 4 ринки',
    quote:
      'Просторова світлотінь і скляна типографіка дозволили продукту самому розповісти свою історію без візуального шуму. Усі показники залишилися стабільними як на ноутбуках, так і на смартфонах.',
    author: 'Надія Ліндквіст',
    role: 'Креативна директорка, Forma Systems',
  },
];
