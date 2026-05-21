// lib/pregnancy.js
// Утилиты, связанные со сроком беременности и онбордингом.

import { db } from './firebase';
import { doc, setDoc, collection, writeBatch, serverTimestamp } from 'firebase/firestore';
import { calendarEventsTemplate } from '../data/calendarEvents';

/**
 * Рассчитывает текущий срок беременности в неделях по дате последней менструации.
 * Согласно ТЗ: срок = (текущая дата - дата последней менструации) в неделях.
 *
 * @param {Date|string} lastMenstruationDate
 * @returns {number} полные недели (0..42)
 */
export function calculatePregnancyWeek(lastMenstruationDate) {
  const start =
    lastMenstruationDate instanceof Date
      ? lastMenstruationDate
      : new Date(lastMenstruationDate);
  const now = new Date();
  const diffMs = now - start;
  const weeks = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 7));
  return Math.max(0, Math.min(42, weeks));
}

/**
 * Возвращает статус события календаря относительно текущего срока.
 * Используется фронтом для цветовой индикации.
 */
export function eventStatus(eventWeek, currentWeek, isCompleted) {
  if (isCompleted) return 'completed';                  // выполнено
  if (eventWeek < currentWeek - 1) return 'attention';  // требует внимания (просрочено)
  if (eventWeek <= currentWeek) return 'time_to_do';    // пора выполнить
  return 'soon';                                        // скоро
}

/**
 * Онбординг пользователя: создаёт документ в users/{uid} и клонирует
 * шаблон календаря в users/{uid}/calendarEvents.
 *
 * @param {string} userId — UID из Firebase Auth
 * @param {object} profile — { age, lastMenstruationDate, isFirstPregnancy?, isMultiple? }
 */
export async function onboardUser(userId, profile) {
  const week = calculatePregnancyWeek(profile.lastMenstruationDate);

  // 1. Профиль
  await setDoc(doc(db, 'users', userId), {
    age: profile.age,
    lastMenstruationDate: new Date(profile.lastMenstruationDate).toISOString(),
    pregnancyWeek: week,
    isFirstPregnancy: profile.isFirstPregnancy ?? null,
    isMultiple: profile.isMultiple ?? false,
    consentAccepted: true,
    createdAt: serverTimestamp(),
    lastSymptom: null,
  });

  // 2. Календарь — пакетная запись
  const batch = writeBatch(db);
  const userEventsRef = collection(doc(db, 'users', userId), 'calendarEvents');

  for (const tpl of calendarEventsTemplate) {
    const eventRef = doc(userEventsRef, tpl.id);
    batch.set(eventRef, {
      week: tpl.week,
      title: tpl.title,
      description: tpl.description,
      category: tpl.category,
      isCompleted: false,
      createdAt: serverTimestamp(),
    });
  }
  await batch.commit();

  return { pregnancyWeek: week };
}
