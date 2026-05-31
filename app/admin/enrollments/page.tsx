'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import StatusBadge from '@/components/StatusBadge';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, XCircle, Filter } from 'lucide-react';

export default function AdminEnrollmentsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return; }
    if (status === 'authenticated') {
      if ((session?.user as any)?.role !== 'ADMIN') { router.push('/'); return; }
      fetch('/api/enrollments').then(r => r.json()).then(d => { setEnrollments(d); setLoading(false); });
    }
  }, [status, session, router]);

  async function updateStatus(id: string, newStatus: string) {
    await fetch(`/api/enrollments/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) });
    setEnrollments(prev => prev.map(e => e.id === id ? { ...e, status: newStatus } : e));
  }

  const filtered = filter === 'ALL' ? enrollments : enrollments.filter(e => e.status === filter);

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-10 text-center text-slate-400">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Link href="/admin" className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 text-sm mb-6"><ArrowLeft className="w-4 h-4" /> Admin Dashboard</Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">All Enrollment Requests</h1>

      <div className="flex gap-2 mb-6">
        {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${filter === f ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'}`}>
            {f} {f === 'ALL' ? `(${enrollments.length})` : `(${enrollments.filter(e => e.status === f).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-400">No enrollments found</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((e: any) => (
            <div key={e.id} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-slate-900">{e.studentName}</span>
                    <span className="text-slate-400">→</span>
                    <span className="font-medium text-slate-900">{e.teacherName}</span>
                  </div>
                  <div className="text-xs text-slate-400 space-y-0.5">
                    <p>Student: {e.studentEmail}</p>
                    <p>Teacher: {e.teacherEmail}</p>
                    {e.message && <p className="text-slate-500 mt-1">{e.message}</p>}
                    {e.receiptUrl && <a href={e.receiptUrl} target="_blank" rel="noopener" className="text-indigo-600 hover:underline block">View Receipt</a>}
                    <p>{new Date(e.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={e.status} />
                  {e.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button onClick={() => updateStatus(e.id, 'APPROVED')} className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg text-xs font-medium hover:bg-green-100">
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => updateStatus(e.id, 'REJECTED')} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-medium hover:bg-red-100">
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
