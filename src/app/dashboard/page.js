'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import Link from 'next/link';
import { updateDoc } from 'firebase/firestore';
import { calculatePregnancyWeek } from '@/lib/pregnancy';

export default function DashboardPage() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [events, setEvents] = useState([]);
  const [showDateModal, setShowDateModal] = useState(false);
  const [newDate, setNewDate] = useState('');

  useEffect(() => {
    async function loadData() {
      if (!user) return;

      try {
        // Загружаем профиль
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          setProfile(userSnap.data());
        }

        // Загружаем календарь
        const eventsSnap = await getDocs(
          collection(userRef, 'calendarEvents')
        );

        setEvents(
          eventsSnap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          }))
        );
      } catch (error) {
        console.error(error);
      }
    }

    loadData();
  }, [user]);

  async function toggleComplete(eventId, currentState) {
    const ref = doc(
        db,
        'users',
        user.uid,
        'calendarEvents',
        eventId
    );

    await updateDoc(ref, {
      isCompleted: !currentState,
    });

    setEvents((prev) =>
        prev.map((e) =>
            e.id === eventId
                ? { ...e, isCompleted: !currentState }
                : e
        )
    );
  }
  
  async function changeAge() {
    const newAge = prompt('Введите новый возраст');

    if (!newAge) return;

    const userRef = doc(db, 'users', user.uid);

    await updateDoc(userRef, {
      age: Number(newAge),
    });

    setProfile({
      ...profile,
      age: Number(newAge),
    });
  }

  async function saveNewDate() {
    if (!newDate) return;

    const userRef = doc(db, 'users', user.uid);

    // нормальная ISO дата
    const isoDate = new Date(newDate).toISOString();

    // пересчитываем срок
    const newWeek = calculatePregnancyWeek(isoDate);

    await updateDoc(userRef, {
      lastMenstruationDate: isoDate,
      pregnancyWeek: newWeek,
    });

    // обновляем frontend
    setProfile({
      ...profile,
      lastMenstruationDate: isoDate,
      pregnancyWeek: newWeek,
    });

    setShowDateModal(false);
  }
  

  if (!profile) {
    return (
      <div className="p-10 text-gray-800">
        Загрузка...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-pink-50 p-6">
      <div className="max-w-4xl mx-auto">

        {/* Заголовок */}
        <h1 className="text-4xl font-bold text-pink-700 mb-6">
          Мама рядом
        </h1>

        {/* Карточка срока */}
        <div className="bg-white rounded-2xl p-6 shadow mb-6">
          <h2 className="text-2xl font-bold mb-2 text-gray-800">
            Текущая неделя беременности
          </h2>

          <p className="text-5xl text-pink-600 font-bold">
            {profile.pregnancyWeek}
          </p>

          <p className="text-gray-600 mb-3">
            Возраст: {profile.age}
          </p>
          
          <div className="flex gap-3 mt-4">

            <button
                onClick={changeAge}
                className="bg-white border px-4 py-2 rounded-xl text-gray-800 hover:bg-gray-100"
            >
              Изменить возраст
            </button>

            <button
                onClick={() => setShowDateModal(true)}
                className="bg-white border px-4 py-2 rounded-xl text-gray-800 hover:bg-gray-100"
            >
              Изменить дату начала беременности
            </button>

          </div>
          
        </div>

        {/* Кнопки */}
        <div className="flex gap-4 mb-8 flex-wrap">

          <Link
            href="/symptoms"
            className="bg-pink-600 text-white px-5 py-3 rounded-xl hover:bg-pink-700"
          >
            Проверить симптомы
          </Link>

          <Link
            href="/knowledge"
            className="bg-white border border-pink-300 text-pink-700 px-5 py-3 rounded-xl hover:bg-pink-100"
          >
            База знаний
          </Link>

        </div>

        {/* Последний симптом */}
        {profile.lastSymptom && (
            <div
                className={`rounded-2xl p-6 shadow mb-6 ${
                    profile.lastSymptom?.level === 'critical'
                        ? 'bg-red-100'
                        : profile.lastSymptom?.level === 'warning'
                            ? 'bg-yellow-100'
                            : profile.lastSymptom?.level === 'info'
                                ? 'bg-green-100'
                                : 'bg-white'
                }`}
            >
              <h2 className="text-2xl font-bold mb-2 text-gray-800">
                Последний симптом
              </h2>

              {profile.lastSymptom ? (
                  <>
                    <p className="text-xl font-semibold text-gray-800">
                      {profile.lastSymptom.title}
                    </p>

                    <p className="mt-2 text-gray-700">
                      Уровень: {profile.lastSymptom.level}
                    </p>
                  </>
              ) : (
                  <p className="text-gray-700">
                    Нет записей
                  </p>
              )}
            </div>
        )}

        {/* Календарь */}
        <div className="bg-white rounded-2xl p-6 shadow">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">
            Календарь наблюдения
          </h2>

          <div className="space-y-4">

            {events.length === 0 && (
              <p className="text-gray-500">
                Событий пока нет
              </p>
            )}

            {events
              .sort((a, b) => a.week - b.week)
              .map((event) => (
                <div
                  key={event.id}
                  className={`rounded-2xl p-5 shadow transition ${
                      event.isCompleted
                          ? 'bg-green-100 border-2 border-green-300'
                          : event.week <= profile.pregnancyWeek
                              ? 'bg-blue-100'
                              : 'bg-white'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">
                        {event.title}
                      </h3>

                      <p className="text-gray-600">
                        {event.description}
                      </p>
                    </div>

                    <div className="text-pink-600 font-bold">
                      {event.week} нед.
                    </div>
                  </div>

                  <p className="text-sm font-semibold mb-2 text-gray-600">
                    Статус:{' '}
                    {event.isCompleted
                        ? '✅ Выполнено'
                        : '⏳ Не выполнено'}
                  </p>

                  <button
                      onClick={() => toggleComplete(event.id, event.isCompleted)}
                      className={`mt-3 px-4 py-2 rounded-xl text-white transition ${
                          event.isCompleted
                              ? 'bg-gray-500'
                              : 'bg-green-600'
                      }`}
                  >
                    {event.isCompleted
                        ? 'Отметить как НЕ выполнено'
                        : 'Отметить как выполнено'}
                  </button>
                  
                </div>
              ))}

          </div>
        </div>

      </div>

      {showDateModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
            <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md">

              <h2 className="text-2xl font-bold mb-4 text-gray-800">
                Изменить дату начала беременности
              </h2>

              <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full border p-3 rounded-xl text-gray-800"
              />

              <div className="flex gap-3 mt-5">

                <button
                    onClick={saveNewDate}
                    className="bg-pink-600 text-white px-5 py-3 rounded-xl"
                >
                  Сохранить
                </button>

                <button
                    onClick={() => setShowDateModal(false)}
                    className="bg-gray-200 px-5 py-3 rounded-xl text-gray-800"
                >
                  Отмена
                </button>

              </div>
            </div>
          </div>
      )}
      
    </main>
  );
}