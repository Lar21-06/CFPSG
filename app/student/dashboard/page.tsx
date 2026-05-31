'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import StatusBadge from '@/components/StatusBadge';
import Link from 'next/link';
import { BookOpen, Clock, CheckCircle, XCircle, User } from 'lucide-react';

export default function StudentDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return; }
    if (status === 'authenticated') {
      if ((session?.user as any)?.role !== 'STUDENT') { router.push('/'); return; }
      fetch('/api/enrollments').then(r => r.json()).then(d => { setEnrollments(d); setLoading(false); });
    }
  }, [status, session, router]);

  if (status === 'loading' || loading) return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="h-8 bg-slate-200 rounded w-1/3 animate-pulse mb-8" />
      <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-white rounded-2xl border animate-pulse" />)}</div>
    </div>
  );

  const pending = enrollments.filter(e => e.status === 'PENDING');
  const approved = enrollments.filter(e => e.status === 'APPROVED');
  const rejected = enrollments.filter(e => e.status === 'REJECTED');

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Welcome back, {session?.user?.name}</p>
        </div>
        <Link href="/teachers" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">
          Find Teachers
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center">
          <Clock className="w-6 h-6 text-amber-500 mx-auto mb-2" />
          <div className="text-2xl font-bold text-slate-900">{pending.length}</div>
          <div className="text-xs text-slate-500">Pending</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center">
          <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-2" />
          <div className="text-2xl font-bold text-slate-900">{approved.length}</div>
          <div className="text-xs text-slate-500">Approved</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center">
          <BookOpen className="w-6 h-6 text-indigo-500 mx-auto mb-2" />
          <div className="text-2xl font-bold text-slate-900">{enrollments.length}</div>
          <div className="text-xs text-slate-500">Total Requests</div>
        </div>
      </div>

      {/* Enrollment list */}
      <h2 className="font-semibold text-slate-900 mb-4">My Enrollment Requests</h2>
      {enrollments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No enrollment requests yet</p>
          <Link href="/teachers" className="mt-3 inline-block text-indigo-600 text-sm hover:underline">Browse teachers →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {enrollments.map((e: any) => {
            let subjects: string[] = [];
            try { subjects = JSON.parse(e.subjects || '[]'); } catch {}
            return (
              <div key={e.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
                {e.photoUrl ? (
                  <img src={e.photoUrl} alt={e.teacherName} className="w-12 h-12 rounded-xl object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center text-lg font-bold text-indigo-600">
                    {e.teacherName?.[0]}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-900">{e.teacherName}</div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {subjects.slice(0, 2).map((s: string) => (
                      <span key={s} className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">{s}</span>
                    ))}
                  </div>
                  {e.message && <p className="text-xs text-slate-500 mt-1 truncate">{e.message}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={e.status} />
                  <span className="text-xs text-slate-400">{new Date(e.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
