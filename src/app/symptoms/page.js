'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { logSymptomForUser } from '@/lib/symptomClassifier';
import { symptoms } from '@/data/symptoms';
import Link from 'next/link';

export default function SymptomsPage() {
    const { user } = useAuth();

    const [input, setInput] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    async function handleCheck() {
        if (!user) {
            alert('Нужно войти в аккаунт');
            return;
        }

        setLoading(true);

        try {
            const res = await logSymptomForUser(user.uid, input);
            setResult(res);
        } catch (error) {
            console.error(error);
            alert('Ошибка проверки симптома');
        }

        setLoading(false);
    }

    async function handleQuickSymptom(symptomId) {
        if (!user) return;

        const res = await logSymptomForUser(user.uid, {
            id: symptomId,
        });

        setResult(res);
    }

    return (
        <main className="min-h-screen bg-pink-50 p-6">

            <Link
                href="/dashboard"
                className="inline-block mb-6 bg-white hover:bg-gray-100 text-gray-800 px-5 py-3 rounded-xl shadow"
            >
                ← Назад
            </Link>
            
            <div className="max-w-2xl mx-auto">

                <h1 className="text-4xl font-bold text-pink-700 mb-6">
                    Проверка симптомов
                </h1>

                <div className="bg-white rounded-2xl shadow p-6">

          <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Опишите симптом..."
              className="w-full border rounded-xl p-4 min-h-[150px] text-gray-800 placeholder-gray-400"
          />
                    <label className="text-2xl font-bold mb-3 text-gray-800">Или выберите из списка</label>

                    <div className="flex flex-wrap gap-3 mt-4 mb-4">

                        {symptoms.map((symptom) => (
                            <button
                                key={symptom.id}
                                onClick={() => handleQuickSymptom(symptom.id)}
                                className="bg-pink-100 hover:bg-pink-200 text-pink-800 px-4 py-2 rounded-full text-sm"
                            >
                                {symptom.title}
                            </button>
                        ))}

                    </div>

                    <button
                        onClick={handleCheck}
                        disabled={loading}
                        className="mt-4 bg-pink-600 hover:bg-pink-700 text-white px-6 py-3 rounded-xl"
                    >
                        {loading ? 'Проверяем...' : 'Проверить'}
                    </button>

                </div>

                {result && (
                    <div
                        className={`mt-6 rounded-2xl p-6 shadow ${
                            result.level === 'critical'
                                ? 'bg-red-100'
                                : result.level === 'warning'
                                    ? 'bg-yellow-100'
                                    : 'bg-green-100'
                        }`}
                    >
                        <h2 className="text-2xl font-bold mb-3 text-gray-800">
                            {result.title}
                        </h2>

                        <p className="mb-3 text-gray-700">
                            {result.description}
                        </p>

                        <p className="font-semibold text-gray-800">
                            {result.recommendation}
                        </p>

                        {result.emergencyAction && (
                            <button className="mt-4 bg-red-600 text-white px-5 py-3 rounded-xl">
                                {result.emergencyAction}
                            </button>
                        )}

                        <p className="mt-4 text-sm text-gray-500">
                            {result.disclaimer}
                        </p>
                    </div>
                )}

            </div>
        </main>
    );
}