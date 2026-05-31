import { db } from '@/lib/db';
import Link from 'next/link';

const SUBJECT_ICONS: Record<string, string> = {
  maths: '📐', chemistry: '⚗️', physics: '⚡', biology: '🧬',
  english: '📚', history: '🏛️', computing: '💻', economics: '📊',
};

const SUBJECT_COLORS: Record<string, string> = {
  maths: 'from-blue-500 to-indigo-600',
  chemistry: 'from-green-500 to-emerald-600',
  physics: 'from-purple-500 to-violet-600',
  biology: 'from-rose-500 to-pink-600',
  english: 'from-amber-500 to-orange-600',
  history: 'from-stone-600 to-stone-800',
  computing: 'from-cyan-500 to-sky-600',
  economics: 'from-teal-500 to-green-600',
};

export default async function SubjectsPage() {
  const result = await db.execute('SELECT * FROM Subject ORDER BY name', []);
  const subjects = result.rows as any[];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">All Subjects</h1>
      <p className="text-slate-500 mb-8">Choose a subject to find qualified teachers</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {subjects.map((s: any) => {
          const color = SUBJECT_COLORS[s.slug] || 'from-slate-500 to-slate-700';
          const icon = SUBJECT_ICONS[s.slug] || '📖';
          return (
            <Link key={s.id} href={`/subjects/${s.slug}`}>
              <div className={`bg-gradient-to-br ${color} rounded-2xl p-8 text-white text-center hover:scale-105 transition-transform duration-200 cursor-pointer shadow-md hover:shadow-xl`}>
                <div className="text-5xl mb-4">{icon}</div>
                <div className="font-bold text-xl">{s.name}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
