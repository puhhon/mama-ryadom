// lib/symptomClassifier.js
// Классификатор симптомов: находит симптом по тексту/ID и сохраняет результат
// в карточку пользователя (коллекция users, подколлекция symptomLog).
//
// Используется на фронте (Next.js, Client Components) и в API Routes.

import { db } from './firebase'; // твоя инициализация firebase
import {
  doc,
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { symptoms as localSymptoms } from '../data/symptoms';

// --- Нормализация текста ----------------------------------------------------

/**
 * Приводит строку к нижнему регистру, заменяет ё на е, чистит лишнее.
 * Используется и для пользовательского ввода, и для keywords при сравнении.
 */
function normalize(text) {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// --- Поиск симптома ---------------------------------------------------------

/**
 * Ищет симптом по свободному тексту жалобы.
 * Возвращает совпадение с наибольшим количеством найденных ключевых слов.
 * Если ничего не найдено — возвращает null.
 *
 * @param {string} userInput — что ввёл пользователь
 * @param {Array} symptomsList — база симптомов (по умолчанию локальная)
 * @returns {object|null} симптом или null
 */
export function findSymptom(userInput, symptomsList = localSymptoms) {
  const text = normalize(userInput);
  if (!text) return null;

  let bestMatch = null;
  let bestScore = 0;

  for (const symptom of symptomsList) {
    let score = 0;
    for (const keyword of symptom.keywords) {
      const normKeyword = normalize(keyword);
      if (text.includes(normKeyword)) {
        // длинные ключи весят больше, чтобы "сильная боль" перебивала "боль"
        score += normKeyword.split(' ').length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = symptom;
    }
  }

  return bestMatch;
}

/**
 * Если фронт уже знает ID (выбор из списка частых симптомов) — берём напрямую.
 */
export function getSymptomById(id, symptomsList = localSymptoms) {
  return symptomsList.find((s) => s.id === id) || null;
}

// --- Классификация и формирование ответа -----------------------------------

/**
 * Возвращает структуру с уровнем, цветом и рекомендацией. Если симптом
 * не найден — возвращает безопасный fallback с просьбой обратиться к врачу.
 *
 * Это то, что фронт показывает пользователю на экране результата.
 */
export function classifySymptom(input) {
  // Принимаем либо строку (свободный текст), либо { id } (выбор из списка)
  const symptom =
    typeof input === 'string'
      ? findSymptom(input)
      : input?.id
      ? getSymptomById(input.id)
      : null;

  if (!symptom) {
    return {
      found: false,
      level: 'warning',
      color: 'yellow',
      title: 'Не удалось распознать симптом',
      description:
        'Мы не смогли точно определить, о чём идёт речь. Если вы беспокоитесь — лучше проконсультироваться с врачом.',
      recommendation: 'Опишите ощущения врачу или попробуйте выбрать симптом из списка.',
      emergencyAction: null,
      symptomId: null,
      disclaimer: 'Это не диагноз. Сервис носит информационный характер.',
    };
  }

  return {
    found: true,
    level: symptom.level,                    // info | warning | critical
    color: levelToColor(symptom.level),      // green | yellow | red
    title: symptom.title,
    description: symptom.description,
    recommendation: symptom.recommendation,
    emergencyAction: symptom.emergencyAction, // только для critical
    symptomId: symptom.id,
    disclaimer:
      symptom.level === 'critical'
        ? 'Это не диагноз. Немедленно обратитесь за медицинской помощью.'
        : 'Это не диагноз, обратитесь к врачу.',
  };
}

function levelToColor(level) {
  return { info: 'green', warning: 'yellow', critical: 'red' }[level] || 'yellow';
}

// --- Запись в карточку пользователя ----------------------------------------

/**
 * Главная функция для фронта: классифицирует симптом, пишет лог
 * в users/{uid}/symptomLog и возвращает результат для отображения.
 *
 * Структура записи в symptomLog:
 *   { symptomId, title, level, userInput, createdAt }
 *
 * Параллельно обновляет users/{uid}.lastSymptom — для быстрого доступа
 * с главного экрана (показывает последний симптом и его уровень).
 */
export async function logSymptomForUser(userId, userInput) {
  if (!userId) throw new Error('logSymptomForUser: userId is required');

  const result = classifySymptom(userInput);

  const logEntry = {
    symptomId: result.symptomId,
    title: result.title,
    level: result.level,
    userInput: typeof userInput === 'string' ? userInput : `[from list: ${userInput.id}]`,
    createdAt: serverTimestamp(),
  };

  // 1. Лог в подколлекции
  const userRef = doc(db, 'users', userId);
  const logRef = collection(userRef, 'symptomLog');
  const logDoc = await addDoc(logRef, logEntry);

  // 2. Денормализованное поле lastSymptom в самом документе пользователя.
  //    Это даёт мгновенный доступ для дашборда без отдельного запроса
  //    в подколлекцию.
  const { updateDoc } = await import('firebase/firestore');
  await updateDoc(userRef, {
    lastSymptom: {
      symptomId: result.symptomId,
      title: result.title,
      level: result.level,
      loggedAt: new Date().toISOString(),
    },
  });

  return { ...result, logId: logDoc.id };
}

// --- Получение истории (для модуля «Календарь наблюдения») -----------------

export async function getRecentSymptomLogs(userId, count = 10) {
  const userRef = doc(db, 'users', userId);
  const logRef = collection(userRef, 'symptomLog');
  const q = query(logRef, orderBy('createdAt', 'desc'), limit(count));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
