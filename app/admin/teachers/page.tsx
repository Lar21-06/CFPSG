'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

export default function AdminTeachersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [teachers, setTeachers] = useState<any[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return; }
    if (status === 'authenticated') {
      if ((session?.user as any)?.role !== 'ADMIN') { router.push('/'); return; }
      fetch('/api/admin/teachers').then(r => r.json()).then(d => { setTeachers(d); setLoading(false); });
    }
  }, [status, session, router]);

  async function updateTeacher(id: string, approved: boolean) {
    await fetch(`/api/admin/teachers/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isApproved: approved }) });
    setTeachers(prev => prev.map(t => t.id === id ? { ...t, isApproved: approved ? 1 : 0 } : t));
  }

  const filtered = filter === 'ALL' ? teachers :
    filter === 'APPROVED' ? teachers.filter(t => t.isApproved) :
    teachers.filter(t => !t.isApproved);

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-10 text-center text-slate-400">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Link href="/admin" className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 text-sm mb-6"><ArrowLeft className="w-4 h-4" /> Admin Dashboard</Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Teacher Profiles</h1>

      <div className="flex gap-2 mb-6">
        {['ALL', 'PENDING', 'APPROVED'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${filter === f ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'}`}>
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-400">No teachers found</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((t: any) => {
            let subjects: string[] = [];
            try { subjects = JSON.parse(t.subjects || '[]'); } catch {}
            return (
              <div key={t.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex gap-4 items-start">
                {t.photoUrl ? (
                  <img src={t.photoUrl} alt={t.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-indigo-100 flex items-center justify-center text-2xl font-bold text-indigo-600 flex-shrink-0">
                    {t.name?.[0]}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-slate-900">{t.name}</p>
                    <span className={`inline-flex px-2 py-0.5 text-xs rounded-full font-medium ${t.isApproved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {t.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">{t.email}</p>
                  {subjects.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {subjects.map((s: string) => <span key={s} className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full">{s}</span>)}
                    </div>
                  )}
                  {t.bio && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{t.bio}</p>}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {!t.isApproved ? (
                    <button onClick={() => updateTeacher(t.id, true)} className="flex items-center gap-1 px-3 py-2 bg-green-50 text-green-700 border border-green-200 rounded-xl text-xs font-medium hover:bg-green-100">
                      <CheckCircle className="w-3.5 h-3.5" /> Approve
                    </button>
                  ) : (
                    <button onClick={() => updateTeacher(t.id, false)} className="flex items-center gap-1 px-3 py-2 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs font-medium hover:bg-red-100">
                      <XCircle className="w-3.5 h-3.5" /> Revoke
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
