// data/calendarEvents.js
// Шаблон плановых событий беременности. При онбординге пользователя эти события
// клонируются в его персональный календарь с привязкой к дате последней менструации.
// category: 'appointment' | 'analysis' | 'ultrasound' | 'vaccination' | 'screening'

export const calendarEventsTemplate = [
  {
    id: 'evt_first_visit',
    week: 7,
    title: 'Первая постановка на учёт',
    description:
      'Запишитесь к акушеру-гинекологу для постановки на учёт. Врач оценит общее состояние и составит план наблюдения.',
    category: 'appointment',
  },
  {
    id: 'evt_first_blood',
    week: 8,
    title: 'Общий и биохимический анализ крови',
    description:
      'Базовые анализы при постановке на учёт: ОАК, биохимия, группа крови и резус-фактор, ВИЧ, гепатиты, сифилис.',
    category: 'analysis',
  },
  {
    id: 'evt_first_urine',
    week: 8,
    title: 'Общий анализ мочи',
    description: 'Сдаётся перед каждым визитом к врачу — помогает отслеживать работу почек.',
    category: 'analysis',
  },
  {
    id: 'evt_screening_1',
    week: 12,
    title: 'Первый скрининг (1 триместр)',
    description:
      'УЗИ + анализ крови на ХГЧ и PAPP-A. Оценивает риски хромосомных аномалий. Проводится с 11-й по 13-ю неделю.',
    category: 'screening',
  },
  {
    id: 'evt_visit_16',
    week: 16,
    title: 'Плановый визит к врачу',
    description: 'Контроль веса, давления, размеров матки, сердцебиения плода.',
    category: 'appointment',
  },
  {
    id: 'evt_screening_2',
    week: 19,
    title: 'Второй скрининг (2 триместр)',
    description:
      'Подробное УЗИ для оценки развития органов малыша. Проводится с 18-й по 21-ю неделю.',
    category: 'screening',
  },
  {
    id: 'evt_glucose_test',
    week: 25,
    title: 'Глюкозотолерантный тест',
    description: 'Тест на гестационный диабет. Выполняется натощак, занимает около 2 часов.',
    category: 'analysis',
  },
  {
    id: 'evt_visit_26',
    week: 26,
    title: 'Плановый визит к врачу',
    description: 'Начало третьего триместра. Обсуждение шевелений малыша и плана дальнейшего наблюдения.',
    category: 'appointment',
  },
  {
    id: 'evt_anti_rh',
    week: 28,
    title: 'Анти-D иммуноглобулин (при резус-отрицательной крови)',
    description:
      'Профилактическая инъекция для женщин с отрицательным резус-фактором. Уточните необходимость у врача.',
    category: 'vaccination',
  },
  {
    id: 'evt_screening_3',
    week: 31,
    title: 'Третий скрининг (3 триместр)',
    description: 'УЗИ + допплерометрия. Оценка кровотока, положения плода, состояния плаценты.',
    category: 'screening',
  },
  {
    id: 'evt_ctg_32',
    week: 32,
    title: 'КТГ (кардиотокография)',
    description: 'Запись сердцебиения малыша и тонуса матки. Проводится регулярно с 32 недели.',
    category: 'analysis',
  },
  {
    id: 'evt_visit_34',
    week: 34,
    title: 'Плановый визит к врачу',
    description: 'Обсуждение подготовки к родам, выбор роддома, упаковка сумки в роддом.',
    category: 'appointment',
  },
  {
    id: 'evt_gbs_test',
    week: 36,
    title: 'Мазок на стрептококк группы B',
    description: 'Скрининг на наличие СГВ для определения тактики ведения родов.',
    category: 'analysis',
  },
  {
    id: 'evt_visit_38',
    week: 38,
    title: 'Плановый визит к врачу',
    description: 'Еженедельный осмотр. Контроль готовности к родам, оценка шейки матки.',
    category: 'appointment',
  },
  {
    id: 'evt_visit_40',
    week: 40,
    title: 'Визит на сроке родов',
    description: 'Если роды не начались — врач оценит состояние и определит тактику дальнейшего ведения.',
    category: 'appointment',
  },
];
