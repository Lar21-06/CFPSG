import { db } from '@/lib/db';
import TeacherCard from '@/components/TeacherCard';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const SUBJECT_ICONS: Record<string, string> = {
  maths: '📐', chemistry: '⚗️', physics: '⚡', biology: '🧬',
  english: '📚', history: '🏛️', computing: '💻', economics: '📊',
};

export default async function SubjectTeachersPage({ params }: { params: { slug: string } }) {
  const subjectResult = await db.execute('SELECT * FROM Subject WHERE slug = ?', [params.slug]);
  const subject = subjectResult.rows[0] as any;

  const teachersResult = await db.execute(
    `SELECT tp.*, u.name, u.email FROM TeacherProfile tp
     JOIN User u ON tp.userId = u.id
     WHERE tp.isApproved = 1 AND tp.subjects LIKE ?
     ORDER BY tp.rating DESC`,
    [`%"${params.slug}"%`]
  );
  const teachers = teachersResult.rows as any[];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <Link href="/subjects" className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 text-sm mb-6">
        <ArrowLeft className="w-4 h-4" /> All Subjects
      </Link>
      <div className="flex items-center gap-3 mb-2">
        <span className="text-4xl">{SUBJECT_ICONS[params.slug] || '📖'}</span>
        <h1 className="text-3xl font-bold text-slate-900">{subject?.name || params.slug} Teachers</h1>
      </div>
      <p className="text-slate-500 mb-8">{teachers.length} qualified teacher{teachers.length !== 1 ? 's' : ''} available</p>

      {teachers.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <p className="text-lg">No teachers available for this subject yet.</p>
          <Link href="/register" className="mt-4 inline-block text-indigo-600 hover:underline text-sm">
            Become a teacher →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {teachers.map((t: any) => <TeacherCard key={t.id} teacher={t} />)}
        </div>
      )}
    </div>
  );
}
