'use client';

import { knowledgeBase } from '@/data/knowledgeBase';
import Link from 'next/link';

export default function KnowledgePage() {
    return (
        <main className="min-h-screen bg-pink-50 p-6">
            
            <Link
                href="/dashboard"
                className="inline-block mb-6 bg-white hover:bg-gray-100 text-gray-800 px-5 py-3 rounded-xl shadow"
            >
                ← Назад
            </Link>
            
            <div className="max-w-4xl mx-auto">

                <h1 className="text-4xl font-bold text-pink-700 mb-8">
                    База знаний
                </h1>

                <div className="grid gap-6">

                    {knowledgeBase.map((article) => (
                        <div
                            key={article.id}
                            className="bg-white rounded-2xl shadow p-6"
                        >
                            <div className="flex items-center gap-3 mb-3">

                                <div className="text-3xl">
                                    {article.icon}
                                </div>

                                <h2 className="text-2xl font-bold text-gray-800">
                                    {article.title}
                                </h2>

                            </div>

                            <p className="text-gray-700 leading-relaxed">
                                {article.content}
                            </p>

                            <div className="mt-4 text-sm text-pink-600 font-semibold">
                                {article.category}
                            </div>
                        </div>
                    ))}

                </div>

            </div>
        </main>
    );
}