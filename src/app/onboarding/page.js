'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { onboardUser } from '@/lib/pregnancy';
import { useAuth } from '@/hooks/useAuth';

export default function OnboardingPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [age, setAge] = useState('');
  const [date, setDate] = useState('');
  const [first, setFirst] = useState(false);
  const [multiple, setMultiple] = useState(false);
  
  async function handleSubmit() {
    if (!user) {
      alert('Пользователь ещё загружается');
      return;
    }

    await onboardUser(user.uid, {
      age: Number(age),
      lastMenstruationDate: date,
      isFirstPregnancy: first,
      isMultiple: multiple,
    });

    router.push('/dashboard');
  }

  return (
    <main className="min-h-screen bg-pink-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl p-8 shadow-xl w-full max-w-lg">
        <h1 className="text-3xl font-bold mb-6 text-pink-700">
          Анкета
        </h1>

        <input
          type="number"
          placeholder="Возраст"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          className="w-full border p-3 rounded-xl mb-4 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-400"
        />

        <label className="block mb-2 text-gray-700 font-medium">
          Дата начала беременности (дата последней менструации)
        </label>
        
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border p-3 rounded-xl mb-4 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-400"
        />

        <label className="flex gap-2 mb-3 text-gray-800">
          <input
            type="checkbox"
            checked={first}
            onChange={(e) => setFirst(e.target.checked)}
          />
          Первая беременность
        </label>

        <label className="flex gap-2 mb-6 text-gray-800">
          <input
            type="checkbox"
            checked={multiple}
            onChange={(e) => setMultiple(e.target.checked)}
          />
          Многоплодная беременность
        </label>

        <button
          onClick={handleSubmit}
          className="w-full bg-pink-600 text-white p-3 rounded-xl"
        >
          Продолжить
        </button>
      </div>
    </main>
  );
}